/**
 * Session setup.
 *
 * Stub-or-not is one call, not a ROM connect followed by a second connect.
 * connectionMode is assigned at the call site, so it cannot drift from C.
 */

import { Transport } from "../transport.js";
import { EspLoaderError, FlasherError } from "../wasm/bindings.js";
import { EspDevice, Scratch, Session, checkResult, createExports, session } from "../wasm/bindings.js";
import { attachPort, createWasmModule, CreateEspFlasherModule, LoadWasmOptions } from "../wasm/loader.js";

/** ROM download baud. Every connect starts here regardless of the final rate. */
const ROM_BAUDRATE = 115200;

export type { CreateEspFlasherModule, LoadWasmOptions };

export interface ConnectEspOptions extends LoadWasmOptions {
  transport: Transport;
  /** Target baud after connect (default: stay at 115200). */
  baudrate?: number;
  /** Open the transport at 115200 if it is not already open. Default true. */
  openTransport?: boolean;
  /** Upload and run the flasher stub. Default true. Ignored with secureDownloadMode. */
  stub?: boolean;
  /** Connect in secure download mode with the given flash size (bytes). */
  secureDownloadMode?: { flashSize: number };
}

export async function connectEsp(options: ConnectEspOptions): Promise<EspDevice> {
  const { transport, baudrate, openTransport = true, stub = true, secureDownloadMode, log } = options;

  // One module per device: ASYNCIFY suspends one call per instance.
  const module = await createWasmModule({ wasmUrl: options.wasmUrl, factory: options.factory, log });
  const exports = createExports(module);

  if (openTransport && !transport.device.readable) {
    await transport.open(ROM_BAUDRATE);
  }

  if (transport.baudrate !== ROM_BAUDRATE) {
    log?.(`Resetting transport to ${ROM_BAUDRATE} baud before connect...`);
    await transport.reconfigureBaud(ROM_BAUDRATE);
  }

  const attached = attachPort(module, exports, transport);
  const loader = exports.sessionNew();
  if (!loader) {
    attached.detach();
    throw new FlasherError(EspLoaderError.Fail, "flasher_session_new() returned NULL");
  }

  const scratch = new Scratch(module);

  const esp: Session = {
    transport,
    module,
    exports,
    scratch,
    loader,
    port: attached.port,
    connectionMode: "rom",
    released: false,
    release(): void {
      if (esp.released) {
        return;
      }
      esp.released = true;
      scratch.free();
      exports.sessionDelete(loader);
      attached.detach();
    },
  };

  try {
    checkResult(await exports.initSerial(loader, attached.port), "esp_loader_init_serial");

    if (secureDownloadMode) {
      log?.("Connecting in secure download mode...");
      checkResult(
        await exports.connectSecureDownloadMode(loader, secureDownloadMode.flashSize),
        "esp_loader_connect_secure_download_mode",
      );
      esp.connectionMode = "secure-download";
    } else if (stub) {
      log?.("Connecting and uploading stub...");
      checkResult(await exports.connectWithStub(loader), "esp_loader_connect_with_stub");
      esp.connectionMode = "stub";
    } else {
      log?.("Connecting in ROM mode...");
      checkResult(await exports.connect(loader), "esp_loader_connect");
      esp.connectionMode = "rom";
    }

    if (baudrate && baudrate !== ROM_BAUDRATE) {
      log?.(`Changing baud rate to ${baudrate}...`);
      checkResult(await exports.changeTransmissionRate(loader, baudrate), "esp_loader_change_transmission_rate");
    }
  } catch (error) {
    esp.release();
    throw error;
  }

  return esp;
}

/**
 * Tear a session down: deinit the loader, then free everything this module owns.
 * @param esp
 */
export async function disconnectEsp(esp: EspDevice): Promise<void> {
  const internal = esp as Session;
  if (internal.released) {
    return;
  }
  const s = session(esp);
  try {
    await s.exports.deinit(s.loader);
  } finally {
    s.release();
  }
}
