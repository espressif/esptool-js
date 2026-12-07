/**
 * Bindings to the WASM module.
 *
 * Companion to native/wasm_port.c. The split between the two files is by what
 * each side is in a position to know:
 *
 *   - Calls taking only scalars bind straight to esp_loader_*.
 *   - Calls needing a cfg struct filled go through a flasher_* wrapper, because
 *     struct layout is C's business. No field offset appears in this file, so an
 *     upstream layout change is a C compile error on a field name rather than a
 *     silently misaligned flash parameter at runtime.
 *   - Which call to make stays TypeScript's business. The wrappers carry no
 *     policy: stub-or-ROM, baud sequencing and block sizes are decided in ops/.
 *
 * The loader and the cfg structs live in one C-side session from
 * flasher_session_new(), so the library's _state (sequence numbers, the MD5
 * context) survives start -> write* -> finish as it is meant to. Scratch holds
 * only what JS itself needs: an out-parameter word and a reused payload buffer.
 */

import type { Transport } from "../transport.js";
import { EspLoaderError, espLoaderErrorName } from "../generated/espSerialFlasher.js";
export {
  EspLoaderError,
  TargetChip,
  SecurityInfo,
  SECURITY_INFO_BYTES,
  TARGET_CHIP_COUNT,
  decodeSecurityInfo,
  targetChipName,
} from "../generated/espSerialFlasher.js";

export class FlasherError extends Error {
  constructor(
    public readonly code: number,
    message?: string,
  ) {
    const name = espLoaderErrorName(code);
    super(message ? `${name}: ${message}` : name);
    this.name = "FlasherError";
  }
}

export function checkResult(code: number, context?: string): void {
  if (code !== EspLoaderError.Success) {
    throw new FlasherError(code, context);
  }
}

/** Active target protocol mode for a connected session. */
export type EspConnectionMode = "rom" | "stub" | "secure-download";

/**
 * Everything the port hooks in wasm_port.c need, keyed by port pointer in
 * Module.__ports. rxWait MUST be resolved by the transport reader loop; polling
 * it reintroduces the 4 ms setTimeout clamp described in review #4b.
 */
export interface PortBinding {
  transport: Transport;
  rxAvailable: () => number;
  rxRead: (ptr: number, size: number) => void;
  rxClear: () => void;
  rxWait: (size: number, timeoutMs: number) => Promise<boolean>;
}

export type LogFn = (message: string) => void;

/** JavaScript-owned fields used to initialize esp_loader_flash_cfg_t. */
export interface FlashConfig {
  offset: number;
  imageSize: number;
  blockSize: number;
  skipVerify?: boolean;
}

/** JavaScript-owned fields used to initialize esp_loader_flash_deflate_cfg_t. */
export interface FlashDeflateConfig {
  offset: number;
  imageSize: number;
  compressedSize: number;
  blockSize: number;
}

/** JavaScript-owned fields used to initialize esp_loader_mem_cfg_t. */
export interface MemConfig {
  offset: number;
  size: number;
  blockSize: number;
}

export interface EspFlasherModule {
  cwrap: (
    ident: string,
    returnType: string | null,
    argTypes: string[],
    opts?: { async?: boolean },
  ) => (...args: number[]) => number | Promise<number>;
  getValue: (ptr: number, type: string) => number;
  setValue: (ptr: number, value: number, type: string) => void;
  _malloc: (size: number) => number;
  _free: (ptr: number) => void;
  HEAPU8: Uint8Array;
  /** Port pointer -> its JS side. Replaces the module-global __transport. */
  __ports?: Map<number, PortBinding>;
  __log?: LogFn;
  /** Tail of the serialized call queue (see wrap()). */
  __queue?: Promise<unknown>;
  /** Set when the Emscripten runtime called abort(); the instance is unusable. */
  __aborted?: boolean;
  /** Rejecters of calls waiting on the module, settled by notifyModuleAborted(). */
  __abortWaiters?: Set<(error: Error) => void>;
}

/**
 * The C entry points, one row per function: TS name -> [C symbol, parameters].
 *
 * This table is the entire binding surface. The parameter names are
 * documentation only — cwrap never sees anything but "number" — but the arity
 * is load-bearing: FlasherExports below is derived from these tuples, so a row
 * with the wrong number of parameters is a compile error at every call site
 * rather than a silently truncated call.
 *
 * Rows are esp_loader_* wherever the call takes only scalars and pointers to
 * buffers. Where upstream takes a cfg struct, the row is the flasher_* wrapper
 * from wasm_port.c that fills it, so that no struct layout is mirrored here —
 * every parameter below is a plain number.
 *
 * Adding a function is one row here plus one name in EXPORTED_FUNCTIONS.
 *
 * The optional third column is the C return type. Most of these return
 * esp_loader_error_t, but not all of them do — esp_loader_deinit() and
 * esp_loader_reset_target() are void, and binding those as "number" yields
 * undefined, which checkResult() then reports as a failure.
 */
const ASYNC_EXPORTS = {
  initSerial: ["esp_loader_init_serial", ["loader", "port"]],
  deinit: ["esp_loader_deinit", ["loader"], "void"],
  connect: ["flasher_connect", ["loader"]],
  connectWithStub: ["flasher_connect_with_stub", ["loader"]],
  connectSecureDownloadMode: ["flasher_connect_secure_download", ["loader", "flashSize"]],
  getTarget: ["esp_loader_get_target", ["loader"]],
  changeTransmissionRate: ["esp_loader_change_transmission_rate", ["loader", "rate"]],
  flashDetectSize: ["esp_loader_flash_detect_size", ["loader", "outSize"]],
  flashStart: ["flasher_flash_start", ["loader", "offset", "imageSize", "blockSize", "skipVerify"]],
  flashWrite: ["flasher_flash_write", ["loader", "payload", "size"]],
  flashFinish: ["flasher_flash_finish", ["loader"]],
  flashDeflateStart: ["flasher_flash_deflate_start", ["loader", "offset", "imageSize", "compressedSize", "blockSize"]],
  flashDeflateWrite: ["flasher_flash_deflate_write", ["loader", "payload", "size"]],
  flashDeflateFinish: ["flasher_flash_deflate_finish", ["loader"]],
  flashErase: ["esp_loader_flash_erase", ["loader"]],
  flashEraseRegion: ["esp_loader_flash_erase_region", ["loader", "offset", "size"]],
  flashRead: ["esp_loader_flash_read", ["loader", "buf", "address", "length"]],
  flashVerifyKnownMd5: ["esp_loader_flash_verify_known_md5", ["loader", "address", "size", "md5"]],
  memStart: ["flasher_mem_start", ["loader", "offset", "size", "blockSize"]],
  memWrite: ["flasher_mem_write", ["loader", "payload", "size"]],
  memFinish: ["flasher_mem_finish", ["loader", "entrypoint"]],
  readMac: ["esp_loader_read_mac", ["loader", "mac"]],
  writeRegister: ["esp_loader_write_register", ["loader", "address", "value"]],
  readRegister: ["esp_loader_read_register", ["loader", "address", "outValue"]],
  getSecurityInfo: ["flasher_get_security_info", ["loader", "outInfo"]],
  resetTarget: ["esp_loader_reset_target", ["loader"], "void"],
} as const;

/**
 * Non-suspending helpers from wasm_port.c. The third column is the C return
 * type, which unlike the esp_loader_* rows is not always an error code.
 */
const SYNC_EXPORTS = {
  portNew: ["flasher_port_new", [], "number"],
  portDelete: ["flasher_port_delete", ["port"], "void"],
  sessionNew: ["flasher_session_new", [], "number"],
  sessionDelete: ["flasher_session_delete", ["loader"], "void"],
} as const;

/** Builds a tuple of `number` as long as the parameter-name tuple it is given. */
type NumberArgs<T extends readonly unknown[], Acc extends number[] = []> = Acc["length"] extends T["length"]
  ? Acc
  : NumberArgs<T, [...Acc, number]>;

type SyncReturn<T> = T extends "void" ? void : number;

/** Rows carrying a "void" third column resolve to void rather than an error code. */
type AsyncReturn<T extends readonly unknown[]> = T extends readonly [unknown, unknown, "void"] ? void : number;

/**
 * Internal scalar entry points, each queued behind any call already in flight,
 * plus the synchronous helpers.
 *
 * Derived from the tables above; there is nothing to hand-write here. This is
 * what removes the old "every function named twice and typed twice" duplication.
 * The three cfg-taking start calls are adapted to JavaScript config objects in
 * FlasherExports below.
 */
type RawFlasherExports = {
  [K in keyof typeof ASYNC_EXPORTS]: (
    ...args: NumberArgs<(typeof ASYNC_EXPORTS)[K][1]>
  ) => Promise<AsyncReturn<(typeof ASYNC_EXPORTS)[K]>>;
} & {
  [K in keyof typeof SYNC_EXPORTS]: (
    ...args: NumberArgs<(typeof SYNC_EXPORTS)[K][1]>
  ) => SyncReturn<(typeof SYNC_EXPORTS)[K][2]>;
};

/**
 * JavaScript-facing WASM API.
 *
 * Config structs are represented as ordinary typed objects here. createExports()
 * lowers them to scalar arguments for the C wrappers, which own the real
 * upstream structs and their private mutable state.
 */
export type FlasherExports = Omit<RawFlasherExports, "flashStart" | "flashDeflateStart" | "memStart"> & {
  flashStart: (loader: number, config: FlashConfig) => Promise<number>;
  flashDeflateStart: (loader: number, config: FlashDeflateConfig) => Promise<number>;
  memStart: (loader: number, config: MemConfig) => Promise<number>;
};

type AsyncFn = (...args: number[]) => Promise<number | void>;
type SyncFn = (...args: number[]) => number;

/** How long a single flasher call may run before it is reported as stalled. */
const STALL_REPORT_INTERVAL_MS = 10000;

/**
 * Mark a module as aborted and fail every call waiting on it.
 *
 * An Asyncify abort happens while a call is suspended, so the promise returned
 * by that call never settles. Without this the serialized queue would stay
 * blocked behind it and the caller would hang instead of seeing the error.
 * @param module
 * @param what Abort reason reported by Emscripten.
 */
export function notifyModuleAborted(module: EspFlasherModule, what: unknown): void {
  module.__aborted = true;
  const waiters = module.__abortWaiters;
  module.__abortWaiters = new Set();
  if (waiters) {
    const error = new FlasherError(EspLoaderError.Fail, `WASM module aborted: ${String(what)}`);
    waiters.forEach((reject) => reject(error));
  }
}

/**
 * Wrap an exported function and queue it behind any call already in flight.
 *
 * Still required, and for the same reason as in bindings.ts: ASYNCIFY supports a
 * single suspended call per module instance. Allocating per-device state does
 * not change that — two devices still need two Modules until the build moves to
 * JSPI (review Follow-up B).
 * @param module
 * @param name
 * @param argTypes
 * @param returnType cwrap return type, or null for a void function.
 */
function wrap(module: EspFlasherModule, name: string, argTypes: string[], returnType: string | null): AsyncFn {
  const fn = module.cwrap(name, returnType, argTypes, { async: true }) as AsyncFn;
  return (...args: number[]) => {
    const run = async () => {
      if (module.__aborted) {
        throw new FlasherError(EspLoaderError.Fail, `${name}: WASM module aborted, reconnect to recreate it`);
      }

      let rejectOnAbort: (error: Error) => void = () => undefined;
      const abortedBeforeDone = new Promise<never>((_resolve, reject) => {
        rejectOnAbort = reject;
      });
      const waiters = module.__abortWaiters ?? new Set<(error: Error) => void>();
      module.__abortWaiters = waiters;
      waiters.add(rejectOnAbort);

      const startedAt = Date.now();
      const stallReporter = setInterval(() => {
        module.__log?.(`[W] ${name} still running after ${Math.round((Date.now() - startedAt) / 1000)}s`);
      }, STALL_REPORT_INTERVAL_MS);

      try {
        return await Promise.race([fn(...args), abortedBeforeDone]);
      } finally {
        clearInterval(stallReporter);
        waiters.delete(rejectOnAbort);
      }
    };
    const queued = (module.__queue ?? Promise.resolve()).then(run, run);
    module.__queue = queued.then(
      () => undefined,
      () => undefined,
    );
    return queued;
  };
}

/**
 * Bind a synchronous export. These never touch the serial link, so they must not
 * be queued — queueing them would deadlock any caller that needs a size or a
 * port pointer in order to issue the queued call it is waiting behind.
 * @param module
 * @param name
 * @param argTypes
 * @param returnType cwrap return type, or null for a void function.
 */
function wrapSync(module: EspFlasherModule, name: string, argTypes: string[], returnType: string | null): SyncFn {
  return module.cwrap(name, returnType, argTypes) as SyncFn;
}

/**
 * Instantiate every row of the tables above against a module instance.
 * @param module
 */
export function createExports(module: EspFlasherModule): FlasherExports {
  const bound: Record<string, unknown> = {};
  for (const [key, [symbol, params, returnType]] of Object.entries(ASYNC_EXPORTS)) {
    bound[key] = wrap(
      module,
      symbol,
      params.map(() => "number"),
      returnType === "void" ? null : "number",
    );
  }
  for (const [key, [symbol, params, returnType]] of Object.entries(SYNC_EXPORTS)) {
    bound[key] = wrapSync(
      module,
      symbol,
      params.map(() => "number"),
      returnType === "void" ? null : "number",
    );
  }
  const raw = bound as RawFlasherExports;
  return {
    ...raw,
    flashStart: (loader, config) =>
      raw.flashStart(loader, config.offset, config.imageSize, config.blockSize, config.skipVerify ? 1 : 0),
    flashDeflateStart: (loader, config) =>
      raw.flashDeflateStart(loader, config.offset, config.imageSize, config.compressedSize, config.blockSize),
    memStart: (loader, config) => raw.memStart(loader, config.offset, config.size, config.blockSize),
  };
}

/**
 * Session-lifetime allocations.
 *
 * The cfg structs used to live here; they are now owned by flasher_session_t in
 * wasm_port.c, which is what removed every struct offset from this file. What
 * is left is buffers: one u32 out-parameter, and a staging buffer that is grown
 * rather than reallocated per block (review #6).
 */
export class Scratch {
  /** Out-parameter for calls returning a single uint32_t. */
  readonly u32: number;
  private payload = 0;
  private payloadSize = 0;
  private freed = false;

  constructor(private readonly module: EspFlasherModule) {
    this.u32 = module._malloc(4);
  }

  /**
   * Reusable payload buffer, grown on demand.
   * @param size
   */
  payloadBuffer(size: number): number {
    if (this.freed) {
      throw new FlasherError(EspLoaderError.Fail, "scratch buffer used after release");
    }
    if (size > this.payloadSize) {
      if (this.payload) {
        this.module._free(this.payload);
      }
      this.payload = this.module._malloc(size);
      this.payloadSize = size;
    }
    return this.payload;
  }

  /** Idempotent: u32 is readonly, so a second call would double-free it. */
  free(): void {
    if (this.freed) {
      return;
    }
    this.freed = true;
    for (const ptr of [this.u32, this.payload]) {
      if (ptr) {
        this.module._free(ptr);
      }
    }
    this.payload = 0;
    this.payloadSize = 0;
  }
}

/**
 * Connected device handle. Opaque on purpose: the only field on the public type
 * is the mode established by connectEsp(). The module, pointers and cwrap
 * surface live on Session, which is reachable from src/ and from nowhere else.
 */
export interface EspDevice {
  /**
   * Set at the point the connect call is made, so it cannot drift from C.
   * The old value was mirrored across a two-step connect.
   */
  readonly connectionMode: EspConnectionMode;
}

/** The internal view of an EspDevice. The pointers are the identity. */
export interface Session extends EspDevice {
  transport: Transport;
  module: EspFlasherModule;
  exports: FlasherExports;
  scratch: Scratch;
  /** esp_loader_t*/
  loader: number;
  /** esp_loader_port_t*, and the key into module.__ports */
  port: number;
  connectionMode: EspConnectionMode;
  released: boolean;
  release: () => void;
}

/**
 * The session log, if one was installed. Separate from session() because the
 * warning paths that use it run inside catch blocks, where the released guard
 * would replace the original failure with its own error.
 * @param esp
 */
export function sessionLog(esp: EspDevice): LogFn | undefined {
  return (esp as Session).module?.__log;
}

/**
 * Internal downcast. Every op takes the opaque EspDevice and opens it here;
 * connectEsp() is the only thing that ever builds one, so the cast is total.
 * @param esp
 */
export function session(esp: EspDevice): Session {
  const internal = esp as Session;
  if (internal.released) {
    throw new FlasherError(EspLoaderError.Fail, "device has been released");
  }
  return internal;
}
