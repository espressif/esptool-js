/**
 * Serial options for Web Serial open().
 */
export interface SerialOptions {
  baudRate?: number;
  dataBits?: 7 | 8;
  stopBits?: 1 | 2;
  parity?: ParityType;
  bufferSize?: number;
  flowControl?: FlowControlType;
}

/**
 * The exclusive consumer of received bytes, owned by an active flasher session.
 *
 * The transport used to keep its own copy of every byte. The session queue is
 * now the single owner, and clear() reaches it directly so a baud change or
 * reset really does discard stale bytes.
 */
export interface RxSink {
  push(chunk: Uint8Array): void;
  clear(): void;
}

export type SerialSignals = {
  dataTerminalReady?: boolean;
  requestToSend?: boolean;
};

/**
 * What Transport needs from a serial device. Web Serial's SerialPort satisfies
 * this. WebUSBSerialPort adds setBaudRate so a CH340 can change baud in place.
 */
export interface FlasherPort {
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
  open(options: SerialOptions & { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  setSignals(signals: SerialSignals): Promise<void>;
  getInfo(): SerialPortInfo;
  setBaudRate?: (baudRate: number) => Promise<void>;
}

/**
 * Web Serial transport adapted for the esp-serial-flasher WASM port.
 * Owns port lifecycle, the background RX loop, and baud reconfigure.
 */
export class Transport {
  public baudrate = 115200;
  private reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  private writer: WritableStreamDefaultWriter<Uint8Array> | undefined;
  private backgroundReading = false;
  private readLoopPromise: Promise<void> | null = null;
  private writeChain: Promise<void> = Promise.resolve();
  private reconfiguring = false;
  private rxSink: RxSink | null = null;
  private rxObservers = new Set<(data: Uint8Array) => void>();
  private onDeviceLostCallback: (() => void) | null = null;
  /** Set by the disconnect event; cleared once reacquire() has acted on it. */
  private deviceLost = false;
  private disconnectHandler: ((event: Event) => void) | null = null;
  /** Undefined until open(), setSignals(), or hardReset() has set RTS. A reopen then leaves the line alone. */
  private rtsState: boolean | undefined = undefined;
  private dtrState = false;
  /** Options from the last open(), reused when the port is reopened at a new baud. */
  private serialOptions: SerialOptions = {
    dataBits: 8,
    stopBits: 1,
    parity: "none",
    bufferSize: 1024 * 1024,
    flowControl: "none",
  };

  constructor(public device: FlasherPort) {}

  /**
   * Request a serial port from the user (Web Serial).
   * @param options
   */
  static async requestPort(options?: SerialPortRequestOptions): Promise<Transport> {
    const device = await navigator.serial.requestPort(options);
    return new Transport(device);
  }

  /**
   * Install the exclusive consumer of received bytes.
   *
   * There is at most one, because a flasher session has to be the only thing
   * dequeuing protocol bytes. Passing null detaches it (console-only mode).
   * Observers may coexist with a sink and never consume bytes.
   * @param sink
   */
  setRxSink(sink: RxSink | null): void {
    this.rxSink = sink;
  }

  /**
   * Register a passive observer of raw RX chunks (serial monitor, logger).
   * @param observer
   * @returns {() => void} A function that removes this observer.
   */
  addRxObserver(observer: (data: Uint8Array) => void): () => void {
    this.rxObservers.add(observer);
    return () => {
      this.rxObservers.delete(observer);
    };
  }

  /**
   * Drop buffered bytes. Called around every operation that invalidates the stream.
   */
  clearRx(): void {
    this.rxSink?.clear();
  }

  private dispatchRx(chunk: Uint8Array): void {
    this.rxSink?.push(chunk);
    this.rxObservers.forEach((observer) => observer(chunk));
  }

  setDeviceLostCallback(callback: (() => void) | null): void {
    this.onDeviceLostCallback = callback;
  }

  /**
   * Replace the underlying SerialPort (e.g. after device reconnect).
   * Caller must open() again after updating.
   * @param newDevice
   */
  updateDevice(newDevice: FlasherPort): void {
    this.device = newDevice;
  }

  getInfo(): string {
    const info = this.device.getInfo();
    return info.usbVendorId && info.usbProductId
      ? `WebSerial VendorID 0x${info.usbVendorId.toString(16)} ProductID 0x${info.usbProductId.toString(16)}`
      : "";
  }

  getPid(): number | undefined {
    return this.device.getInfo().usbProductId;
  }

  /**
   * Open the serial port and start the background reader.
   * @param baudRate
   * @param options
   */
  async open(baudRate = 115200, options: SerialOptions = {}): Promise<void> {
    this.baudrate = baudRate;
    // A disconnect latched while no session was running says nothing about the
    // device we are opening now.
    this.deviceLost = false;
    this.serialOptions = {
      dataBits: options.dataBits ?? 8,
      stopBits: options.stopBits ?? 1,
      parity: options.parity ?? "none",
      bufferSize: options.bufferSize ?? 1024 * 1024,
      flowControl: options.flowControl ?? "none",
    };
    // A failed signal write must not look like RTS was set, or the next reopen would drive the lines.
    this.rtsState = undefined;
    await this.device.open(this.openOptions(baudRate));

    try {
      await this.setSignals({ dataTerminalReady: false, requestToSend: false });
    } catch {
      // Some adapters do not support signal control.
    }

    if (navigator.serial) {
      this.disconnectHandler = (event: Event) => {
        if (event.target === (this.device as unknown as EventTarget)) {
          // Latched for reacquire(): the event fires even when the device returns
          // too quickly for a poll of getPorts() to ever observe it missing.
          this.deviceLost = true;
          this.onDeviceLostCallback?.();
        }
      };
      navigator.serial.addEventListener("disconnect", this.disconnectHandler);
    }

    this.clearRx();
    this.startBackgroundReader();
  }

  /**
   * @param baud
   * @param serialOptions
   * @deprecated Use open()
   */
  async connect(baud = 115200, serialOptions: SerialOptions = {}): Promise<void> {
    await this.open(baud, serialOptions);
  }

  private startBackgroundReader(): void {
    if (this.backgroundReading) {
      return;
    }
    this.backgroundReading = true;
    this.readLoopPromise = (async () => {
      try {
        if (!this.device.readable) {
          return;
        }
        const reader = this.device.readable.getReader();
        this.reader = reader;
        while (this.backgroundReading) {
          try {
            const { value, done } = await reader.read();
            if (done) {
              break;
            }
            if (value && value.length > 0) {
              this.dispatchRx(value);
            }
          } catch {
            if (this.backgroundReading) {
              break;
            }
          }
        }
      } finally {
        this.backgroundReading = false;
        if (this.reader) {
          try {
            this.reader.releaseLock();
          } catch {
            // ignore
          }
          this.reader = undefined;
        }
        this.readLoopPromise = null;
      }
    })();
  }

  private async stopBackgroundReader(): Promise<void> {
    if (!this.backgroundReading && !this.readLoopPromise) {
      return;
    }
    this.backgroundReading = false;
    const pending = this.readLoopPromise;
    if (this.reader) {
      // The read loop can release its lock before the driver's cancel promise settles.
      try {
        this.reader.cancel().catch(() => {
          // The loop releases the reader in finally even when cancel fails.
        });
      } catch {
        // ignore
      }
    }
    await this.waitForStreamsToUnlock();
    if (pending) {
      try {
        await pending;
      } catch {
        // ignore
      }
    }
  }

  /**
   * Wait until the readable and writable streams are unlocked.
   * Gives up after 2 seconds so a stuck reader cannot block close() forever.
   */
  private async waitForStreamsToUnlock(): Promise<void> {
    const deadline = Date.now() + 2000;
    while (this.device.readable?.locked || this.device.writable?.locked) {
      if (Date.now() >= deadline) {
        throw new Error("Serial streams did not unlock before closing the port");
      }
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }

  private openOptions(baudRate: number): SerialOptions & { baudRate: number } {
    return {
      baudRate,
      dataBits: this.serialOptions.dataBits ?? 8,
      stopBits: this.serialOptions.stopBits ?? 1,
      parity: this.serialOptions.parity ?? "none",
      bufferSize: this.serialOptions.bufferSize ?? 1024 * 1024,
      flowControl: this.serialOptions.flowControl ?? "none",
    };
  }

  private rememberLines(signals: SerialSignals): void {
    if (signals.dataTerminalReady !== undefined) {
      this.dtrState = signals.dataTerminalReady;
    }
    if (signals.requestToSend !== undefined) {
      this.rtsState = signals.requestToSend;
    }
  }

  private async releaseWriter(closeWriter: boolean): Promise<void> {
    if (!this.writer) {
      return;
    }
    try {
      if (closeWriter) {
        await this.writer.close();
      }
    } catch {
      // ignore
    }
    try {
      this.writer.releaseLock();
    } catch {
      // ignore
    }
    this.writer = undefined;
  }

  /**
   * Write raw bytes to the serial port (used by WASM port ops).
   * @param data
   */
  async write(data: Uint8Array): Promise<void> {
    if (!this.device.writable) {
      throw new Error("Serial port not open or not writable");
    }
    if (this.reconfiguring) {
      throw new Error("Cannot write while serial port is reconfiguring");
    }

    this.writeChain = this.writeChain.then(async () => {
      if (!this.device.writable) {
        throw new Error("Serial port became unavailable during write");
      }
      const writer = this.writer ?? this.device.writable.getWriter();
      this.writer = writer;
      await writer.write(data);
    });

    try {
      await this.writeChain;
    } catch (err) {
      await this.releaseWriter(false);
      this.writeChain = Promise.resolve();
      throw err;
    }
  }

  async setSignals(signals: SerialSignals): Promise<void> {
    await this.device.setSignals(signals);
    this.rememberLines(signals);
  }

  /**
   * Hard-reset the target (esptool HardReset / linux_port DTR_RTS).
   * Pulses EN low via RTS while keeping BOOT/IO0 high (DTR deasserted).
   * Classic USB-UART wiring: DTR→IO0, RTS→EN (inverted transistors).
   * @param resetHoldMs
   */
  async hardReset(resetHoldMs = 100): Promise<void> {
    await this.setSignals({ dataTerminalReady: false, requestToSend: true });
    await new Promise((resolve) => setTimeout(resolve, resetHoldMs));
    await this.setSignals({ dataTerminalReady: false, requestToSend: false });
    this.clearRx();
  }

  /**
   * Change host baud. setBaudRate changes the rate in place.
   * A port reopen restores RTS and then DTR so the auto-reset circuit does not power-cycle the chip.
   * @param newBaud
   */
  async reconfigureBaud(newBaud: number): Promise<void> {
    if (this.baudrate === newBaud) {
      return;
    }
    if (typeof this.device.setBaudRate === "function") {
      await this.device.setBaudRate(newBaud);
      this.baudrate = newBaud;
      this.clearRx();
      return;
    }
    try {
      await this.writeChain;
    } catch {
      // ignore pending write errors before reconfigure
    }

    this.reconfiguring = true;
    try {
      await this.releaseWriter(false);
      await this.stopBackgroundReader();
      this.clearRx();
      await this.device.close();
      await this.device.open(this.openOptions(newBaud));
      this.clearRx();
      if (this.rtsState !== undefined && this.serialOptions.flowControl !== "hardware") {
        // Restore RTS before DTR. Releasing DTR first can assert reset on auto-reset circuits.
        await this.setSignals({ requestToSend: this.rtsState });
        await this.setSignals({ dataTerminalReady: this.dtrState });
      }
      this.startBackgroundReader();
      this.baudrate = newBaud;
    } finally {
      this.reconfiguring = false;
    }
  }

  /**
   * Re-acquire the device after it re-enumerates on the USB bus.
   *
   * An ESP32 with a built-in USB-Serial/JTAG peripheral hosts its own USB
   * device, so resetting the chip into the bootloader takes that device off the
   * bus. Chrome's SerialPort handle is then bound to something that no longer
   * exists.
   *
   * An external USB-UART bridge stays enumerated while the chip behind it
   * resets, so this is only needed for the USB-JTAG reset path. The RX sink and
   * observers are preserved: the session owning them is mid-connect.
   * @param timeoutMs How long to wait for the device to come back.
   */
  async reacquire(timeoutMs = 8000): Promise<void> {
    const baud = this.baudrate;
    const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

    /*
     * Identity, not VID/PID. getInfo() exposes only usbVendorId/usbProductId,
     * so two identical boards are indistinguishable by it. Chrome hands back
     * the same SerialPort instance for a device the origin has been granted.
     */
    const original = this.device;

    // Whether the chip re-enumerates is not deterministic. Polling getPorts()
    // races a drop-and-return that finishes inside one poll interval. The
    // disconnect event is queued regardless of how fast the device comes back.
    await sleep(400);

    if (!this.deviceLost && this.device.writable) {
      // Never left the bus. Closing here would re-drive the control lines and
      // undo the download mode we just entered.
      return;
    }
    this.deviceLost = false;

    await this.releaseDevice();

    const resolve = async (): Promise<SerialPort | undefined> => {
      const present = await navigator.serial.getPorts();
      const same = present.find((port) => port === original);
      if (same) {
        return same;
      }
      if (present.length === 1) {
        return present[0];
      }
      if (present.length === 0) {
        return undefined;
      }
      throw new Error(`${present.length} devices are granted; cannot tell which one returned after the reset`);
    };

    const deadline = Date.now() + timeoutMs;
    let lastError: unknown = null;
    while (Date.now() < deadline) {
      const port = await resolve();
      if (port) {
        try {
          this.device = port;
          await this.open(baud);
          if (this.device.writable) {
            return;
          }
          await this.releaseDevice();
        } catch (error) {
          lastError = error;
        }
      }
      await sleep(100);
    }

    const detail = lastError instanceof Error ? `: ${lastError.message}` : "";
    throw new Error(`Device did not return to the bus within ${timeoutMs} ms${detail}`);
  }

  /**
   * Tear down everything bound to the current SerialPort, keeping the RX sink,
   * observers and baud rate so a reacquire() can resume the same session.
   */
  private async releaseDevice(): Promise<void> {
    // Drop the writer before the unlock wait, or a held write lock fails the deadline.
    await this.releaseWriter(true);
    await this.stopBackgroundReader();

    if (this.disconnectHandler && navigator.serial) {
      navigator.serial.removeEventListener("disconnect", this.disconnectHandler);
      this.disconnectHandler = null;
    }
    try {
      await this.device.close();
    } catch {
      // Already gone; that is the case this exists for.
    }
    this.writeChain = Promise.resolve();
  }

  async close(): Promise<void> {
    this.rxObservers.clear();
    // Drop the writer before the unlock wait, or a held write lock fails the deadline.
    await this.releaseWriter(true);
    await this.stopBackgroundReader();
    this.clearRx();

    if (this.disconnectHandler && navigator.serial) {
      navigator.serial.removeEventListener("disconnect", this.disconnectHandler);
      this.disconnectHandler = null;
    }

    if (this.device) {
      try {
        let attempts = 0;
        while ((this.device.readable?.locked || this.device.writable?.locked) && attempts < 10) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          attempts++;
        }
        await this.device.close();
      } catch {
        // ignore
      }
    }
    this.writeChain = Promise.resolve();
    this.baudrate = 115200;
  }

  /** @deprecated Use close() */
  async disconnect(): Promise<void> {
    await this.close();
  }
}
