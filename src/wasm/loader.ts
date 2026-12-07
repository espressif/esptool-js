/**
 * Module + port lifecycle for the thin bindings (bindings.ts / wasm_port.c).
 *
 * Two things differ from loader.ts:
 *
 *  1. No module singleton. One Module per device is what actually gives multiple
 *     devices under Asyncify (review #1 / Follow-up A); the compiled factory is
 *     still cached, since only instantiation needs to be per-device.
 *  2. The RX buffer has a single owner — RxQueue — instead of being a Uint8Array
 *     the transport reallocates and the WASM port slices (review #5, #5a). It is
 *     also the thing that makes an event-driven rxWait possible (review #4b):
 *     waiters are resolved by push(), never by a timer.
 */

import type { EspFlasherModule, LogFn, PortBinding } from "./bindings.js";
import { notifyModuleAborted } from "./bindings.js";
import type { RxSink, Transport } from "../transport.js";

/**
 * The Emscripten factory exported by wasm/esp_flasher.js.
 *
 * Deliberately loose in its return type: the precise EspFlasherModule shape is
 * internal, and naming it here forced callers passing the real generated
 * factory to cast (the example did, with `as never`).
 */
export type CreateEspFlasherModule = (moduleOverrides?: Record<string, unknown>) => Promise<unknown>;

let moduleFactory: CreateEspFlasherModule | null = null;

/**
 * Default URL for the WASM binary relative to this package's wasm/ folder.
 */
export function defaultWasmUrl(): string {
  try {
    return new URL("../../wasm/esp_flasher.wasm", import.meta.url).href;
  } catch {
    return "./wasm/esp_flasher.wasm";
  }
}

export interface LoadWasmOptions {
  /** URL of the .wasm binary. Defaults to the copy shipped in this package. */
  wasmUrl?: string;
  /** Module factory to use instead of importing wasm/esp_flasher.js. */
  factory?: CreateEspFlasherModule;
  log?: LogFn;
}

async function importModuleFactory(): Promise<CreateEspFlasherModule> {
  if (moduleFactory) {
    return moduleFactory;
  }
  const mod = await import("../../wasm/esp_flasher.js");
  const factory = mod.default as unknown as CreateEspFlasherModule;
  if (typeof factory !== "function") {
    throw new Error("Failed to load createEspFlasherModule from wasm/esp_flasher.js");
  }
  moduleFactory = factory;
  return factory;
}

/**
 * Instantiate a fresh WASM module. Callers own the instance and should not share
 * one between devices: ASYNCIFY allows a single suspended call per instance.
 * @param options
 */
export async function createWasmModule(options: LoadWasmOptions = {}): Promise<EspFlasherModule> {
  const factory = options.factory ?? (await importModuleFactory());
  const wasmUrl = options.wasmUrl ?? defaultWasmUrl();

  let created: EspFlasherModule | null = null;
  const instance = (await factory({
    locateFile: (path: string) => (path.endsWith(".wasm") ? wasmUrl : path),
    print: (text: string) => options.log?.(text),
    printErr: (text: string) => options.log?.(text),
    // An aborted Emscripten runtime stays broken forever, so fail the calls
    // waiting on it and let the caller build a fresh instance.
    onAbort: (what: unknown) => {
      if (created) {
        notifyModuleAborted(created, what);
      }
      options.log?.(`[E] WASM module aborted: ${String(what)}`);
    },
  })) as EspFlasherModule;
  created = instance;

  instance.__ports = new Map();
  if (options.log) {
    instance.__log = options.log;
  }
  return instance;
}

/** Reset the cached factory (mainly for tests). */
export function resetWasmFactoryCache(): void {
  moduleFactory = null;
}

interface Waiter {
  need: number;
  resolve: (ok: boolean) => void;
  timer: ReturnType<typeof setTimeout>;
}

/**
 * Byte queue between the transport reader loop and the WASM port.
 *
 * Single owner of the received bytes. Append is amortised O(1) into a growing
 * backing store with a read cursor, replacing the allocate-and-copy-everything
 * per chunk in Transport.appendToSerialBuffer (review #5).
 */
export class RxQueue implements RxSink {
  private buf: Uint8Array;
  private head = 0;
  private tail = 0;
  private waiter: Waiter | null = null;

  constructor(initialCapacity = 64 * 1024) {
    this.buf = new Uint8Array(initialCapacity);
  }

  available(): number {
    return this.tail - this.head;
  }

  push(chunk: Uint8Array): void {
    if (chunk.length === 0) {
      return;
    }
    this.ensureRoom(chunk.length);
    this.buf.set(chunk, this.tail);
    this.tail += chunk.length;

    // Event-driven: this is the only thing that completes a wait (review #4b).
    const waiter = this.waiter;
    if (waiter && this.available() >= waiter.need) {
      this.waiter = null;
      clearTimeout(waiter.timer);
      waiter.resolve(true);
    }
  }

  /**
   * Copy `size` bytes into the module heap at `ptr` and consume them.
   * @param heap
   * @param ptr
   * @param size
   */
  readInto(heap: Uint8Array, ptr: number, size: number): void {
    if (this.available() < size) {
      throw new Error(`RxQueue.readInto: asked for ${size}, have ${this.available()}`);
    }
    heap.set(this.buf.subarray(this.head, this.head + size), ptr);
    this.head += size;
    if (this.head === this.tail) {
      this.head = 0;
      this.tail = 0;
    }
  }

  clear(): void {
    this.head = 0;
    this.tail = 0;
    // A pending waiter can never be satisfied from a cleared queue, but the
    // caller is still inside a timed read; let its own timeout settle it.
  }

  /**
   * Resolve true once `size` bytes are readable, false at timeout.
   * @param size
   * @param timeoutMs
   */
  wait(size: number, timeoutMs: number): Promise<boolean> {
    if (this.available() >= size) {
      return Promise.resolve(true);
    }
    if (this.waiter) {
      // The WASM side is strictly sequential; a second waiter means a bug in the
      // call queue rather than a case to support.
      return Promise.reject(new Error("RxQueue.wait: a wait is already pending"));
    }
    return new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => {
        this.waiter = null;
        resolve(false);
      }, timeoutMs);
      this.waiter = { need: size, resolve, timer };
    });
  }

  private ensureRoom(extra: number): void {
    if (this.tail + extra <= this.buf.length) {
      return;
    }
    const pending = this.available();
    // Compact first; only grow when compaction is not enough.
    if (pending + extra <= this.buf.length) {
      this.buf.copyWithin(0, this.head, this.tail);
    } else {
      let capacity = this.buf.length * 2;
      while (capacity < pending + extra) {
        capacity *= 2;
      }
      const next = new Uint8Array(capacity);
      next.set(this.buf.subarray(this.head, this.tail));
      this.buf = next;
    }
    this.head = 0;
    this.tail = pending;
  }
}

export interface AttachedPort {
  /** esp_loader_port_t*, and the key in module.__ports */
  port: number;
  rx: RxQueue;
  detach: () => void;
}

/**
 * Allocate a port, wire the transport to it, and register it on the module.
 *
 * The port pointer is the key, so several ports can coexist on one module — the
 * hooks in wasm_port.c look up Module.__ports.get(port) rather than reading a
 * module-global transport.
 * @param module
 * @param exports
 * @param exports.portNew
 * @param exports.portDelete
 * @param transport
 */
export function attachPort(
  module: EspFlasherModule,
  exports: { portNew: () => number; portDelete: (port: number) => void },
  transport: Transport,
): AttachedPort {
  const port = exports.portNew();
  if (!port) {
    throw new Error("flasher_port_new() returned NULL");
  }
  const rx = new RxQueue();

  // RxQueue becomes the transport's single RX consumer for the session, so an
  // internal clearRx() (baud change, hard reset) reaches this queue.
  transport.setRxSink(rx);

  const binding: PortBinding = {
    transport,
    rxAvailable: () => rx.available(),
    rxRead: (ptr, size) => rx.readInto(module.HEAPU8, ptr, size),
    rxClear: () => rx.clear(),
    rxWait: (size, timeoutMs) => rx.wait(size, timeoutMs),
  };
  module.__ports?.set(port, binding);

  return {
    port,
    rx,
    detach: () => {
      module.__ports?.delete(port);
      transport.setRxSink(null);
      exports.portDelete(port);
    },
  };
}
