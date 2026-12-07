/*
 * SPDX-FileCopyrightText: 2024-2026 Espressif Systems (Shanghai) CO LTD
 *
 * SPDX-License-Identifier: Apache-2.0
 *
 * WebAssembly port for esp-serial-flasher — thin variant.
 *
 * This port keeps only what genuinely cannot live in JavaScript, and lets
 * TypeScript call esp_loader_* directly instead of going through a C wrapper
 * per API function:
 *
 *   stays in C   port ops table (read/write/delay must suspend under Asyncify,
 *                and ops->log takes a va_list, which cannot cross to JS)
 *                allocation of esp_loader_t / wasm_port_t and persistent cfgs
 *                ESP_LOADER_CONNECT_DEFAULT (a macro; does not cross)
 *
 *   moves to TS  the loader instance and its lifetime
 *                cfg values, represented as ordinary typed objects
 *                all sequencing policy: connect strategy, baud reset, stub choice
 *
 * Nothing here is per-API; adding an upstream call means adding one name to
 * EXPORTED_FUNCTIONS, not a wrapper.
 *
 * ---------------------------------------------------------------------------
 * REQUIRED JAVASCRIPT CONTRACT
 * ---------------------------------------------------------------------------
 * Every hook is keyed by the port pointer, so one Module can host several ports:
 *
 *   Module.__ports : Map<number, PortBinding>
 *
 *   PortBinding.transport                    Transport instance:
 *       .write(Uint8Array)              -> Promise
 *       .setSignals({dataTerminalReady} | {requestToSend}) -> Promise
 *                                       one line per call; the reset
 *                                       sequences live in C, not here
 *       .getPid()                       -> number|undefined  (USB-JTAG detect)
 *       .reconfigureBaud(baud)          -> Promise
 *       .reacquire()                    -> Promise  (USB-JTAG re-enumeration)
 *   PortBinding.rxAvailable()            -> number   readable bytes, no side effects
 *   PortBinding.rxRead(ptr, n)           -> void     copy n bytes into HEAPU8 at ptr
 *   PortBinding.rxClear()                -> void
 *   PortBinding.rxWait(n, ms)            -> Promise<boolean>
 *                                          resolve true once >= n bytes are
 *                                          readable, false on timeout. MUST be
 *                                          event-driven, not polled (review #4b).
 *
 *   Module.__log(string)                 -> void     optional, module-wide
 *
 * ---------------------------------------------------------------------------
 * DESIGN NOTES
 * ---------------------------------------------------------------------------
 *  - There is no context singleton. wasm_port_t is heap allocated per port by
 *    flasher_port_new() and flasher_session_t per session by
 *    flasher_session_new(), so a session's identity is a pointer rather than an
 *    implied global.
 *  - The port carries no baud rate. Deciding whether to reset to 115200 before
 *    connecting belongs to TypeScript, which knows the transport's actual rate
 *    first-hand; mirroring it here would give the value two writers.
 *  - The EM_JS hooks take the port pointer instead of reading a module-global
 *    Module.__transport, which is what makes several ports per Module possible.
 *  - No struct layout crosses the boundary. Every cfg is filled here from plain
 *    integer arguments and security info is repacked into a layout this file
 *    defines, so TypeScript holds no field offsets and upstream can reorder or
 *    extend its structs without breaking anything on the JS side.
 *
 * NOTE ON CONCURRENCY: allocating per-port state does not by itself allow two
 * devices to be driven at once. Asyncify permits exactly one suspended call per
 * module instance, so concurrent use still requires one Module per device. The
 * gain is that switching to JSPI becomes a build-flag change instead of a
 * rewrite (review Follow-up B).
 */

#include <stdint.h>
#include <stdbool.h>
#include <stdio.h>
#include <stddef.h>
#include <stdlib.h>
#include <stdarg.h>
#include <string.h>

#include "esp_loader_io.h"
#include "esp_loader.h"
#include <emscripten.h>

#ifndef SERIAL_FLASHER_RESET_HOLD_TIME_MS
#define SERIAL_FLASHER_RESET_HOLD_TIME_MS 100
#endif
#ifndef SERIAL_FLASHER_BOOT_HOLD_TIME_MS
#define SERIAL_FLASHER_BOOT_HOLD_TIME_MS 50
#endif

/* USB product ID of the built-in USB-Serial/JTAG peripheral. Matches esptool's
 * USB_JTAG_SERIAL_PID and main's esploader.ts:162. See review #3. */
#define USB_JTAG_SERIAL_PID 0x1001

/* Settle time between phases of the USB-Serial/JTAG sequence. */
#define USB_JTAG_SETTLE_MS 100

typedef struct {
  esp_loader_port_t port;  /* must be first — container_of anchor */
  double deadline_ms;      /* monotonic, from emscripten_get_now() */
} wasm_port_t;

/* ------------------------------------------------------------------ */
/* Session: the loader plus every cfg struct upstream needs to persist  */
/* ------------------------------------------------------------------ */
/*
 * esp_loader_flash_cfg_t and friends are session state, not call arguments:
 * the library keeps its sequence number and MD5 context in the trailing _state
 * and expects the same struct across start -> write* -> finish. They live here,
 * next to the loader they belong to, rather than in a JS-side scratch buffer.
 *
 * That is what lets JavaScript stop mirroring struct layouts. Nothing outside
 * this file knows a field offset, so an upstream layout change is a compile
 * error on a field name instead of a silent misalignment at runtime — which is
 * why the _Static_assert wall that used to stand here is gone.
 *
 * `loader` must stay first: flasher_session_new() hands JS the address of the
 * session, and JS passes that same pointer both to the flasher_* wrappers below
 * and straight to the esp_loader_* functions that need no wrapper.
 */
typedef struct {
  esp_loader_t                   loader;
  esp_loader_flash_cfg_t         flash;
  esp_loader_flash_deflate_cfg_t deflate;
  esp_loader_mem_cfg_t           mem;
} flasher_session_t;

_Static_assert(offsetof(flasher_session_t, loader) == 0,
               "JS passes one pointer as both flasher_session_t* and esp_loader_t*");

static flasher_session_t *session_of(esp_loader_t *loader)
{
  return (flasher_session_t *)loader;
}

/* ------------------------------------------------------------------ */
/* JavaScript bridge — every hook keyed by port pointer                 */
/* ------------------------------------------------------------------ */

EM_ASYNC_JS(int, js_serial_write, (void *port, const uint8_t *data, uint16_t size), {
  const binding = Module.__ports?.get(port);
  if (!binding) {
    console.error("[ERROR] No port binding registered for", port);
    return -1;
  }
  try {
    await binding.transport.write(HEAPU8.slice(data, data + size));
    return 0;
  } catch (error) {
    console.error("[ERROR] Serial write failed:", error);
    return -1;
  }
});

/*
 * Synchronous fast path. Returns 0 and copies out when the bytes are already
 * buffered, -1 otherwise. Deliberately EM_JS (not EM_ASYNC_JS): this must not
 * suspend, because SLIP calls it once per received byte. See review #4a.
 */
EM_JS(int, js_serial_try_read, (void *port, uint8_t *data, uint16_t size), {
  const binding = Module.__ports?.get(port);
  if (!binding || binding.rxAvailable() < size) {
    return -1;
  }
  binding.rxRead(data, size);
  return 0;
});

/* Slow path. rxWait must be resolved by the transport reader loop, never by
 * polling — setTimeout(0) is clamped to 4 ms once nested. See review #4b. */
EM_ASYNC_JS(int, js_serial_wait_read, (void *port, uint8_t *data, uint16_t size, uint32_t timeout_ms), {
  const binding = Module.__ports?.get(port);
  if (!binding) {
    console.error("[ERROR] No port binding registered for", port);
    return -1;
  }
  try {
    const ok = await binding.rxWait(size, timeout_ms);
    if (!ok) {
      return -2;
    }
    binding.rxRead(data, size);
    return 0;
  } catch (error) {
    console.error("[ERROR] Serial read failed:", error);
    return -1;
  }
});

EM_JS(void, js_serial_clear, (void *port), {
  Module.__ports?.get(port)?.rxClear();
});

EM_JS(int, js_transport_pid, (void *port), {
  const binding = Module.__ports?.get(port);
  const pid = binding ? binding.transport.getPid() : undefined;
  return typeof pid === "number" ? pid : -1;
});

/* Classic USB-UART wiring: DTR -> IO0, RTS -> EN. */
/*
 * Line-state primitives. Deliberately dumb: one line per call, no sequencing,
 * no hold times, no notion of what a reset is. Every reset sequence lives in C
 * below, so the pulse trains are reviewable next to each other rather than
 * scattered through JavaScript string literals.
 *
 * Both lines move in one call. That is safe as long as the sequence visits
 * every intermediate (DTR,RTS) state it needs to - see the USB-JTAG reset
 * below, where omitting (1,1) drops the peripheral off the USB bus.
 */
EM_ASYNC_JS(void, js_set_signals, (void *port, int dtr, int rts), {
  const binding = Module.__ports?.get(port);
  if (!binding) { return; }
  try {
    await binding.transport.setSignals({ dataTerminalReady: !!dtr, requestToSend: !!rts });
  } catch (error) {
    Module.__log?.("[D] setSignals failed: " + (error && error.message || error));
  }
});

/*
 * Re-look-up the device after it re-enumerates. A chip with an internal
 * USB-Serial/JTAG peripheral hosts its own USB device, so resetting it takes
 * that device off the bus and Chrome's SerialPort handle dies with it. The
 * transport decides whether anything actually happened; this is a no-op when
 * the device never left.
 */
EM_ASYNC_JS(int, js_reacquire, (void *port), {
  const binding = Module.__ports?.get(port);
  if (!binding) { return -1; }
  try {
    await binding.transport.reacquire();
    return 0;
  } catch (error) {
    const message = "device did not come back after reset: " + (error && error.message || error);
    console.error("[ERROR] " + message);
    Module.__log?.("[E] " + message);
    return -1;
  }
});


EM_ASYNC_JS(int, js_change_baud_rate, (void *port, uint32_t new_baud), {
  const binding = Module.__ports?.get(port);
  if (!binding) {
    console.error("[ERROR] No port binding registered for", port);
    return 1;
  }
  try {
    await binding.transport.reconfigureBaud(new_baud);
    return 0;
  } catch (error) {
    console.error("[ERROR] Baud rate change failed:", error);
    return 1;
  }
});

EM_ASYNC_JS(void, js_delay_ms, (uint32_t ms), {
  await new Promise((resolve) => setTimeout(resolve, ms));
});

EM_JS(void, js_debug_print, (const char *str), {
  const message = UTF8ToString(str);
  if (typeof Module.__log === "function") {
    Module.__log(message);
  } else {
    console.log(message);
  }
});

/* ------------------------------------------------------------------ */
/* Port operations                                                      */
/* ------------------------------------------------------------------ */

/* Called by the library from esp_loader_init_serial() -> loader_init_common().
 * No separate init call exists or is needed: filling this slot is the whole
 * registration (review #5a). */
static esp_loader_error_t wasm_port_init(esp_loader_port_t *port)
{
  wasm_port_t *p = container_of(port, wasm_port_t, port);
  js_serial_clear(port);  /* a new session must not inherit stale bytes */
  p->deadline_ms = 0.0;
  return ESP_LOADER_SUCCESS;
}

/* Called by the library from esp_loader_deinit(). */
static void wasm_port_deinit(esp_loader_port_t *port)
{
  wasm_port_t *p = container_of(port, wasm_port_t, port);
  js_serial_clear(port);
  p->deadline_ms = 0.0;
}

static esp_loader_error_t wasm_write(esp_loader_port_t *port, const uint8_t *data, uint16_t size,
                                     uint32_t timeout)
{
  (void)timeout;
  return js_serial_write(port, data, size) == 0 ? ESP_LOADER_SUCCESS : ESP_LOADER_ERROR_FAIL;
}

static esp_loader_error_t wasm_read(esp_loader_port_t *port, uint8_t *data, uint16_t size,
                                    uint32_t timeout)
{
  /* [#4a][#4d] Availability first: if the bytes are already buffered this
   * returns without suspending, even when the deadline has lapsed. */
  if (js_serial_try_read(port, data, size) == 0) {
    return ESP_LOADER_SUCCESS;
  }
  if (timeout == 0) {
    return ESP_LOADER_ERROR_TIMEOUT;
  }

  /* [#4b] Event-driven wait; the only path that pays an Asyncify suspend. */
  int result = js_serial_wait_read(port, data, size, timeout);
  if (result == 0) {
    return ESP_LOADER_SUCCESS;
  }
  return (result == -2) ? ESP_LOADER_ERROR_TIMEOUT : ESP_LOADER_ERROR_FAIL;
}

/*
 * Reset sequences, transcribed from esp_pylib/serial_reset.py.
 *
 * PIN_HIGH is false and PIN_LOW is true upstream; pyserial's assert-DTR
 * convention matches Web Serial's, so the booleans carry over unchanged.
 */
typedef struct {
  bool dtr;
  bool rts;
} line_state_t;

static void set_lines(esp_loader_port_t *port, line_state_t *lines, bool dtr, bool rts)
{
  lines->dtr = dtr;
  lines->rts = rts;
  js_set_signals(port, dtr ? 1 : 0, rts ? 1 : 0);
}

/* classic_bootloader_reset(): external USB-UART bridge, DTR -> IO0, RTS -> EN. */
static void bootloader_reset_classic(esp_loader_port_t *port)
{
  line_state_t lines = { false, false };

  set_lines(port, &lines, false, true);       /* IO0 high, EN low  -> in reset  */
  js_delay_ms(SERIAL_FLASHER_RESET_HOLD_TIME_MS);
  set_lines(port, &lines, true, false);       /* IO0 low,  EN high -> boot into loader */
  js_delay_ms(SERIAL_FLASHER_BOOT_HOLD_TIME_MS);
  set_lines(port, &lines, false, false);      /* IO0 high, done    */
}

/*
 * usb_jtag_bootloader_reset(): internal USB-Serial/JTAG peripheral.
 *
 * (DTR,RTS) walks (0,0) -> (1,0) -> (1,1) -> (0,1) -> (0,0). What matters is
 * that (1,1) is visited: the original sequence went (1,0) -> (0,1) directly and
 * took the peripheral off the USB bus part-way through, after which the
 * trailing "out of reset" write never reached the chip and it stayed held down.
 * Upstream reaches (1,1) via separate DTR/RTS writes because pyserial can only
 * set one line per ioctl. Web Serial can set both at once, so each state here
 * is a single two-line write: same states, 5 control transfers instead of 14.
 * Verified on an ESP32-S3 - what the peripheral needs is the state, not the
 * write granularity.
 */
static void bootloader_reset_usb_jtag(esp_loader_port_t *port)
{
  line_state_t lines = { false, false };

  set_lines(port, &lines, false, false);      /* idle          (0,0) */
  js_delay_ms(USB_JTAG_SETTLE_MS);
  set_lines(port, &lines, true, false);       /* set IO0       (1,0) */
  js_delay_ms(USB_JTAG_SETTLE_MS);
  set_lines(port, &lines, true, true);        /* traverse      (1,1) */
  set_lines(port, &lines, false, true);       /* reset         (0,1) */
  js_delay_ms(USB_JTAG_SETTLE_MS);
  set_lines(port, &lines, false, false);      /* out of reset  (0,0) */
}

static bool port_is_usb_jtag(esp_loader_port_t *port)
{
  return js_transport_pid(port) == USB_JTAG_SERIAL_PID;
}

/* [#3] Reset strategy follows the USB peripheral, as main's esploader.ts:591 did. */
static void wasm_enter_bootloader(esp_loader_port_t *port)
{
  if (port_is_usb_jtag(port)) {
    bootloader_reset_usb_jtag(port);
    js_reacquire(port);
  } else {
    bootloader_reset_classic(port);
  }
  js_serial_clear(port);
}

/*
 * hard_reset(): pulse EN low via RTS only, leaving IO0 alone, so the chip
 * restarts into the application rather than the bootloader.
 *
 * Upstream holds EN for 0.1 s on a UART bridge and 0.2 s plus a further 0.2 s
 * for a chip on its internal USB peripheral, because that device leaves the bus
 * while reset is asserted and pyserial has no way to tell when it is back.
 *
 * We hold 0.1 s for both and skip the trailing wait: js_reacquire() waits on
 * Chrome's disconnect event and then for the device to reappear, so it knows
 * when re-enumeration finished instead of guessing a duration.
 */
static void wasm_reset_target(esp_loader_port_t *port)
{
  line_state_t lines = { false, false };
  const bool usb_jtag = port_is_usb_jtag(port);

  /*
   * Establish IO0 before touching EN rather than assuming it. line_state_t
   * starts at {false,false}, but the real lines may be anything - a preceding
   * enter_bootloader leaves DTR asserted. Pulsing EN while IO0 is still low
   * makes the chip latch download mode, so a "hard reset" would drop it back
   * into the loader instead of running the application.
   */
  set_lines(port, &lines, false, true);           /* IO0 high, EN low  */
  js_delay_ms(SERIAL_FLASHER_RESET_HOLD_TIME_MS);
  set_lines(port, &lines, false, false);          /* IO0 high, EN high */

  if (usb_jtag) {
    js_reacquire(port);
  }
}

static void wasm_delay_ms(esp_loader_port_t *port, uint32_t ms)
{
  (void)port;
  js_delay_ms(ms);
}

/* [#4c] Pure C, monotonic, per-port. emscripten_get_now() is performance.now(). */
static void wasm_start_timer(esp_loader_port_t *port, uint32_t ms)
{
  wasm_port_t *p = container_of(port, wasm_port_t, port);
  p->deadline_ms = emscripten_get_now() + (double)ms;
}

static uint32_t wasm_remaining_time(esp_loader_port_t *port)
{
  wasm_port_t *p = container_of(port, wasm_port_t, port);
  double remaining = p->deadline_ms - emscripten_get_now();
  return (remaining > 0.0) ? (uint32_t)remaining : 0;
}

/* Cannot move to JS: the library hands us a va_list. */
static void wasm_log(esp_loader_port_t *port, esp_loader_log_level_t level, const char *fmt,
                     va_list args)
{
  (void)port;
  char buffer[256];
  const char *prefix;
  size_t prefix_len;

  switch (level) {
  case ESP_LOADER_LOG_LEVEL_ERROR: prefix = "[E] "; break;
  case ESP_LOADER_LOG_LEVEL_WARN:  prefix = "[W] "; break;
  case ESP_LOADER_LOG_LEVEL_INFO:  prefix = "[I] "; break;
  case ESP_LOADER_LOG_LEVEL_DEBUG: prefix = "[D] "; break;
  default:                         prefix = "";     break;
  }

  prefix_len = strlen(prefix);
  memcpy(buffer, prefix, prefix_len);

  int written = vsnprintf(buffer + prefix_len, sizeof(buffer) - prefix_len, fmt, args);
  if (written < 0) {
    return;
  }
  /* [#10] Mark truncation instead of dropping it silently. */
  if ((size_t)written >= sizeof(buffer) - prefix_len) {
    memcpy(buffer + sizeof(buffer) - 4, "...", 4);
  }
  js_debug_print(buffer);
}

static esp_loader_error_t wasm_change_transmission_rate(esp_loader_port_t *port, uint32_t rate)
{
  return js_change_baud_rate(port, rate) == 0 ? ESP_LOADER_SUCCESS : ESP_LOADER_ERROR_FAIL;
}

static const esp_loader_port_ops_t wasm_ops = {
  .init = wasm_port_init,
  .deinit = wasm_port_deinit,
  .enter_bootloader = wasm_enter_bootloader,
  .reset_target = wasm_reset_target,
  .start_timer = wasm_start_timer,
  .remaining_time = wasm_remaining_time,
  .delay_ms = wasm_delay_ms,
  .log = wasm_log,
  .log_hex = NULL,  /* [#10] unreachable at SERIAL_FLASHER_LOG_LEVEL=WARN */
  .change_transmission_rate = wasm_change_transmission_rate,
  .write = wasm_write,
  .read = wasm_read,
  .spi_set_cs = NULL,
  .sdio_write = NULL,
  .sdio_read = NULL,
  .sdio_card_init = NULL,
};

/* ------------------------------------------------------------------ */
/* The only exports that are not esp_loader_*                           */
/* ------------------------------------------------------------------ */

/*
 * Allocate a port and bind it to the ops table. JS cannot do this itself: it
 * knows neither sizeof(wasm_port_t) nor the address of wasm_ops.
 * The returned pointer is what esp_loader_init_serial() expects, and is also
 * the key JS must register in Module.__ports.
 */
esp_loader_port_t *flasher_port_new(void)
{
  wasm_port_t *p = calloc(1, sizeof(wasm_port_t));
  if (p == NULL) {
    return NULL;
  }
  p->port.ops = &wasm_ops;
  p->deadline_ms = 0.0;
  return &p->port;
}

void flasher_port_delete(esp_loader_port_t *port)
{
  if (port != NULL) {
    free(container_of(port, wasm_port_t, port));
  }
}

/*
 * Session lifetime. JS never learns sizeof(esp_loader_t) or any cfg layout; it
 * holds the returned pointer and hands it back.
 */
esp_loader_t *flasher_session_new(void)
{
  flasher_session_t *s = calloc(1, sizeof(flasher_session_t));
  return s == NULL ? NULL : &s->loader;
}

void flasher_session_delete(esp_loader_t *loader)
{
  free(session_of(loader));
}

/* ------------------------------------------------------------------ */
/* Connect                                                              */
/* ------------------------------------------------------------------ */
/*
 * ESP_LOADER_CONNECT_DEFAULT() is a macro, so it can neither cross to JS nor be
 * checked by the compiler on the other side. Building the args here keeps the
 * macro authoritative instead of duplicating its values in TypeScript.
 *
 * Which of the three to call is still TypeScript's decision — that is policy,
 * and it belongs in the layer that knows the transport's state. Only the struct
 * is C's business.
 */
int flasher_connect(esp_loader_t *loader)
{
  esp_loader_connect_args_t args = ESP_LOADER_CONNECT_DEFAULT();
  return (int)esp_loader_connect(loader, &args);
}

int flasher_connect_with_stub(esp_loader_t *loader)
{
  esp_loader_connect_args_t args = ESP_LOADER_CONNECT_DEFAULT();
  return (int)esp_loader_connect_with_stub(loader, &args);
}

int flasher_connect_secure_download(esp_loader_t *loader, uint32_t flash_size)
{
  esp_loader_connect_args_t args = ESP_LOADER_CONNECT_DEFAULT();
  return (int)esp_loader_connect_secure_download_mode(loader, &args, flash_size);
}

/* ------------------------------------------------------------------ */
/* Flash / RAM: cfg filled here, then start -> write* -> finish         */
/* ------------------------------------------------------------------ */
/*
 * Each _start clears the whole cfg, including the library-owned _state, because
 * the session reuses one struct per kind across operations and upstream expects
 * a freshly declared one.
 */
int flasher_flash_start(esp_loader_t *loader, uint32_t offset, uint32_t image_size,
                        uint32_t block_size, int skip_verify)
{
  esp_loader_flash_cfg_t *cfg = &session_of(loader)->flash;
  memset(cfg, 0, sizeof(*cfg));
  cfg->offset = offset;
  cfg->image_size = image_size;
  cfg->block_size = block_size;
  cfg->skip_verify = skip_verify != 0;
  return (int)esp_loader_flash_start(loader, cfg);
}

int flasher_flash_write(esp_loader_t *loader, void *payload, uint32_t size)
{
  return (int)esp_loader_flash_write(loader, &session_of(loader)->flash, payload, size);
}

int flasher_flash_finish(esp_loader_t *loader)
{
  return (int)esp_loader_flash_finish(loader, &session_of(loader)->flash);
}

int flasher_flash_deflate_start(esp_loader_t *loader, uint32_t offset, uint32_t image_size,
                                uint32_t compressed_size, uint32_t block_size)
{
  esp_loader_flash_deflate_cfg_t *cfg = &session_of(loader)->deflate;
  memset(cfg, 0, sizeof(*cfg));
  cfg->offset = offset;
  cfg->image_size = image_size;
  cfg->compressed_size = compressed_size;
  cfg->block_size = block_size;
  return (int)esp_loader_flash_deflate_start(loader, cfg);
}

int flasher_flash_deflate_write(esp_loader_t *loader, void *payload, uint32_t size)
{
  return (int)esp_loader_flash_deflate_write(loader, &session_of(loader)->deflate, payload, size);
}

int flasher_flash_deflate_finish(esp_loader_t *loader)
{
  return (int)esp_loader_flash_deflate_finish(loader, &session_of(loader)->deflate);
}

int flasher_mem_start(esp_loader_t *loader, uint32_t offset, uint32_t size, uint32_t block_size)
{
  esp_loader_mem_cfg_t *cfg = &session_of(loader)->mem;
  memset(cfg, 0, sizeof(*cfg));
  cfg->offset = offset;
  cfg->size = size;
  cfg->block_size = block_size;
  return (int)esp_loader_mem_start(loader, cfg);
}

int flasher_mem_write(esp_loader_t *loader, void *payload, uint32_t size)
{
  return (int)esp_loader_mem_write(loader, &session_of(loader)->mem, payload, size);
}

int flasher_mem_finish(esp_loader_t *loader, uint32_t entrypoint)
{
  return (int)esp_loader_mem_finish(loader, &session_of(loader)->mem, entrypoint);
}

/* ------------------------------------------------------------------ */
/* Security info                                                        */
/* ------------------------------------------------------------------ */
/*
 * Repacked into a layout this file owns: three uint32_t, JS decodes exactly
 * that. Upstream may reorder or extend esp_loader_target_security_info_t
 * without JS noticing, because the mapping below is by field name.
 *
 * The flag mapping is generated from the public upstream struct. Append-only
 * bool fields therefore reach C and TypeScript together on regeneration.
 */
#include "generated/security_info.inc"

int flasher_get_security_info(esp_loader_t *loader, uint32_t *out)
{
  esp_loader_target_security_info_t info = {0};
  esp_loader_error_t err = esp_loader_get_security_info(loader, &info);
  if (err != ESP_LOADER_SUCCESS) {
    return (int)err;
  }

  out[0] = (uint32_t)info.target_chip;
  out[1] = info.eco_version;
  out[2] = flasher_security_flags(&info);
  return (int)ESP_LOADER_SUCCESS;
}
