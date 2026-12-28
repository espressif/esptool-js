/* global SerialPort, ParityType, FlowControlType */

import { ESPError } from "./types/error.js";
import { sleep } from "./util.js";

/**
 * Options for device serialPort.
 * @interface SerialOptions
 *
 * Note: According to the documentation of the Web Serial API, 'baudRate' is a
 * 'required' field as part of serial options. However, we are currently
 * maintaining 'baudRate' as a separate parameter outside the options
 * dictionary, and it is effectively used in the code. For now, we are
 * keeping it optional in the dictionary to avoid conflicts.
 */
export interface SerialOptions {
  /**
   * A positive, non-zero value indicating the baud rate at which serial communication should be established.
   * @type {number | undefined}
   */
  baudRate?: number | undefined;

  /**
   * The number of data bits per frame. Either 7 or 8.
   * @type {number | undefined}
   */
  dataBits?: 7 | 8 | undefined;

  /**
   * The number of stop bits at the end of a frame. Either 1 or 2.
   * @type {number | undefined}
   */
  stopBits?: 1 | 2 | undefined;

  /**
   * The parity mode: none, even or odd
   * @type {ParityType | undefined}
   */
  parity?: ParityType | undefined;

  /**
   * A positive, non-zero value indicating the size of the read and write buffers that should be created.
   * `Transport.connect` uses 65536 when this is omitted.
   * @type {number | undefined}
   */
  bufferSize?: number | undefined;

  /**
   * The flow control mode: none or hardware.
   * @type {FlowControlType | undefined}
   */
  flowControl?: FlowControlType | undefined;
}

/**
 * Optional capability exposed by serial-port implementations which can change
 * baud rate without closing the port. This is not part of the Web Serial API,
 * but can be implemented by WebUSB adapters using device-specific control
 * transfers.
 */
export interface BaudRateConfigurablePort extends SerialPort {
  setBaudRate?: (baudRate: number) => Promise<void>;
}

/** Web Serial buffer used when the caller does not set `bufferSize`. Chrome's own default is 255 bytes. */
const DEFAULT_SERIAL_BUFFER_SIZE = 65536;

/** Recoverable Web Serial read errors. A new readable stream is created after each one. */
const RECOVERABLE_SERIAL_ERRORS = ["BufferOverrunError", "FramingError", "BreakError", "ParityError"];

/**
 * Decoded SLIP payload. Grows by doubling so each byte is copied a few times, not once per byte.
 */
class SlipPayload {
  private data = new Uint8Array(64);
  private length = 0;

  /**
   * Append one decoded byte.
   * @param {number} byte Decoded payload byte.
   */
  push(byte: number) {
    if (this.length === this.data.length) {
      const grown = new Uint8Array(this.data.length * 2);
      grown.set(this.data);
      this.data = grown;
    }
    this.data[this.length] = byte;
    this.length++;
  }

  /**
   * Copy out the bytes pushed so far.
   * @returns {Uint8Array} Decoded payload.
   */
  bytes(): Uint8Array {
    return this.data.slice(0, this.length);
  }
}

/**
 * Wrapper class around Webserial API to communicate with the serial device.
 * @param {typeof import("w3c-web-serial").SerialPort} device - Requested device prompted by the browser.
 *
 * ```
 * const port = await navigator.serial.requestPort();
 * ```
 */
class Transport {
  public slipReaderEnabled = false;
  public baudrate = 0;
  private traceLog = "";
  private lastTraceTime = Date.now();
  private reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  private buffer: Uint8Array = new Uint8Array(0);
  private readonly dataWaiters = new Set<() => void>();
  private onDeviceLostCallback: (() => void) | null = null;
  /** Cleared by disconnect() so a stream close does not start another read. */
  private reading = false;
  /** True while readLoop() is running, including the gap before runReadLoop() starts. */
  private readLoopActive = false;
  /** In-flight readLoop(), so disconnect() can wait for the reader to drop its lock. */
  private readLoopPromise: Promise<void> | undefined;

  constructor(public device: SerialPort, public tracing = false, enableSlipReader = true) {
    this.slipReaderEnabled = enableSlipReader;
  }

  /**
   * Set callback for when device is lost
   * @param {Function} callback Function to call when device is lost
   */
  setDeviceLostCallback(callback: (() => void) | null) {
    this.onDeviceLostCallback = callback;
  }

  /**
   * Update the device reference (used when re-selecting device after reset)
   * @param {typeof import("w3c-web-serial").SerialPort} newDevice New SerialPort device
   */
  updateDevice(newDevice: SerialPort) {
    this.device = newDevice;
    this.trace("Device reference updated");
  }

  /**
   * Request the serial device vendor ID and Product ID as string.
   * @returns {string} Return the device VendorID and ProductID from SerialPortInfo as formatted string.
   */
  getInfo(): string {
    const info = this.device.getInfo();
    return info.usbVendorId && info.usbProductId
      ? `WebSerial VendorID 0x${info.usbVendorId.toString(16)} ProductID 0x${info.usbProductId.toString(16)}`
      : "";
  }

  /**
   * Request the serial device vendor id from SerialPortInfo.
   * @returns {number | undefined} Return the vendor ID.
   */
  getVid(): number | undefined {
    return this.device.getInfo().usbVendorId;
  }

  /**
   * Request the serial device product id from SerialPortInfo.
   * @returns {number | undefined} Return the product ID.
   */
  getPid(): number | undefined {
    return this.device.getInfo().usbProductId;
  }

  /**
   * Format received or sent data for tracing output.
   * @param {string} message Message to format as trace line.
   */
  trace(message: string) {
    const delta = Date.now() - this.lastTraceTime;
    const prefix = `TRACE ${delta.toFixed(3)}`;
    const traceMessage = `${prefix} ${message}`;
    console.log(traceMessage);
    this.traceLog += traceMessage + "\n";
  }

  async returnTrace() {
    try {
      await navigator.clipboard.writeText(this.traceLog);
      console.log("Text copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  }

  hexify(s: Uint8Array) {
    return Array.from(s)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")
      .padEnd(16, " ");
  }

  hexConvert(uint8Array: Uint8Array, autoSplit = true) {
    if (autoSplit && uint8Array.length > 16) {
      let result = "";
      let s = uint8Array;

      while (s.length > 0) {
        const line = s.slice(0, 16);
        const asciiLine = String.fromCharCode(...line)
          .split("")
          .map((c) => (c === " " || (c >= " " && c <= "~" && c !== "  ") ? c : "."))
          .join("");
        s = s.slice(16);
        result += `\n    ${this.hexify(line.slice(0, 8))} ${this.hexify(line.slice(8))} | ${asciiLine}`;
      }

      return result;
    } else {
      return this.hexify(uint8Array);
    }
  }

  /**
   * Format data packet using the Serial Line Internet Protocol (SLIP).
   * @param {Uint8Array} data Binary unsigned 8 bit array data to format.
   * @returns {Uint8Array} Formatted unsigned 8 bit data array.
   */
  slipWriter(data: Uint8Array) {
    const outData = [];
    outData.push(0xc0);
    for (let i = 0; i < data.length; i++) {
      if (data[i] === 0xdb) {
        outData.push(0xdb, 0xdd);
      } else if (data[i] === 0xc0) {
        outData.push(0xdb, 0xdc);
      } else {
        outData.push(data[i]);
      }
    }
    outData.push(0xc0);
    return new Uint8Array(outData);
  }

  /**
   * Write binary data to device using the WebSerial device writable stream.
   * @param {Uint8Array} data 8 bit unsigned data array to write to device.
   */
  async write(data: Uint8Array) {
    const outData = this.slipWriter(data);

    if (this.device.writable) {
      const writer = this.device.writable.getWriter();
      try {
        if (this.tracing) {
          this.trace(`Write ${outData.length} bytes: ${this.hexConvert(outData)}`);
        }
        await writer.write(outData);
      } finally {
        writer.releaseLock();
        this.notifyWaiters();
      }
    }
  }

  /**
   * Wake readers, drain, and unlock waiters after serial input or a stream lock change.
   */
  private notifyWaiters() {
    for (const wake of this.dataWaiters) wake();
  }

  /**
   * Wait until notifyWaiters() runs or the timeout elapses.
   * Background tabs throttle polling timers, so callers re-check state after waking.
   * @param {number} timeoutMs Maximum time to wait.
   * @returns {Promise<void>} Resolves when notified or the timeout fires.
   */
  private waitForNotify(timeoutMs: number): Promise<void> {
    return new Promise<void>((resolve) => {
      const wake = () => {
        clearTimeout(timer);
        this.dataWaiters.delete(wake);
        resolve();
      };
      const timer = setTimeout(wake, Math.max(0, timeoutMs));
      this.dataWaiters.add(wake);
    });
  }

  /**
   * Append a buffer array after another buffer array
   * @param {Uint8Array} arr1 - First array buffer.
   * @param {Uint8Array} arr2 - magic hex number to select ROM.
   * @returns {Uint8Array} Return a 8 bit unsigned array.
   */
  appendArray(arr1: Uint8Array, arr2: Uint8Array): Uint8Array {
    const combined = new Uint8Array(arr1.length + arr2.length);
    combined.set(arr1);
    combined.set(arr2, arr1.length);
    return combined;
  }

  /**
   * Read from serial device and append to buffer.
   * One reader is held across chunks. After a non-fatal stream close, the loop
   * opens the replacement stream while `reading` is set. disconnect() clears it.
   * @returns {Promise<void>} Resolves when the loop stops.
   */
  readLoop(): Promise<void> {
    this.reading = true;
    this.readLoopActive = true;
    const run = this.runReadLoop().finally(() => {
      this.readLoopActive = false;
      this.notifyWaiters();
      if (this.readLoopPromise === run) {
        this.readLoopPromise = undefined;
      }
    });
    this.readLoopPromise = run;
    return run;
  }

  /**
   * Body of readLoop(). Kept separate so disconnect() can await the in-flight call.
   */
  private async runReadLoop() {
    this.reading = true;
    let consecutiveEmptyStreams = 0;
    while (this.reading && this.device.readable) {
      const reader = this.device.readable.getReader();
      this.reader = reader;
      let fatal = false;
      let receivedData = false;
      try {
        while (this.reading) {
          const { value, done } = await reader.read();
          if (done) {
            this.trace(`Serial port done`);
            break;
          }
          // .read() is not supposed to return empty data when done is false
          if (value && value.length) {
            receivedData = true;
            this.buffer = this.appendArray(this.buffer, Uint8Array.from(value));
            this.notifyWaiters();
          }
        }
      } catch (error) {
        if (error instanceof Error) {
          if (RECOVERABLE_SERIAL_ERRORS.includes(error.name)) {
            this.trace(`Recoverable serial port error: ${error.message}`);
            continue;
          }
          this.trace(`Unrecoverable serial port error: ${error.message}`);
        } else if (error instanceof DOMException) {
          // The read loop cannot continue after a DOMException error
          if (this.onDeviceLostCallback) {
            this.onDeviceLostCallback();
          } else {
            this.trace(`Unrecoverable serial port error: ${error.message}`);
          }
        } else {
          this.trace(`Unrecoverable serial port error: ${error}`);
        }
        fatal = true;
      } finally {
        reader.releaseLock();
        if (this.reader === reader) {
          this.reader = undefined;
        }
        this.notifyWaiters();
      }
      if (fatal || !this.reading || !this.device.readable) {
        break;
      }
      // A stream that ends at once, while readable keeps handing back a new one,
      // would spin this loop with no await. Back off, then stop.
      if (receivedData) {
        consecutiveEmptyStreams = 0;
      } else {
        consecutiveEmptyStreams++;
        if (consecutiveEmptyStreams >= 100) {
          this.trace(`readLoop stopped after ${consecutiveEmptyStreams} empty streams`);
          break;
        }
        await sleep(1);
      }
    }
    this.trace(`readLoop exited`);
  }

  flushInput() {
    this.buffer = new Uint8Array(0);
  }

  /**
   * Actively drain the input buffer: wait for in-flight bytes to arrive
   * (the ROM repeats an unsupported command response 8 times) and discard them.
   * Flushing alone only drops the bytes already buffered.
   * @param {number} quietMs Time without new bytes before considering the stream drained
   * @param {number} maxMs Upper bound on the total wait
   */
  async drainInput(quietMs = 100, maxMs = 400) {
    const deadline = Date.now() + maxMs;
    while (Date.now() < deadline) {
      const lastLength = this.buffer.length;
      const quietDeadline = Date.now() + quietMs;
      while (this.buffer.length === lastLength && Date.now() < quietDeadline && Date.now() < deadline) {
        const remaining = Math.min(quietDeadline, deadline) - Date.now();
        await this.waitForNotify(remaining);
      }
      if (this.buffer.length === lastLength) {
        break;
      }
    }
    if (this.tracing) {
      this.trace(`Drained ${this.buffer.length} bytes from serial buffer`);
    }
    this.flushInput();
  }

  async flushOutput() {
    try {
      if (this.device.writable) {
        const writer = this.device.writable.getWriter();
        try {
          await writer.close();
        } finally {
          writer.releaseLock();
          this.notifyWaiters();
        }
      }
    } catch (error) {
      this.trace(`Error while flushing output: ${error}`);
    }
  }

  // `inWaiting` returns the count of bytes in the buffer
  inWaiting(): number {
    return this.buffer.length;
  }

  // peek at the buffer without removing the data from the buffer
  peek(): Uint8Array {
    return this.buffer;
  }

  /**
   * Detect if the data read from device is a Fatal or Guru meditation error.
   * @param {Uint8Array} input Data read from device
   */
  private detectPanicHandler(input: Uint8Array) {
    const guruMeditationRegex = /G?uru Meditation Error: (?:Core \d panic'ed \(([a-zA-Z ]*)\))?/;
    const fatalExceptionRegex = /F?atal exception \(\d+\): (?:([a-zA-Z ]*)?.*epc)?/;

    const inputString = new TextDecoder("utf-8").decode(input);
    const match = inputString.match(guruMeditationRegex) || inputString.match(fatalExceptionRegex);

    if (match) {
      const cause = match[1] || match[2];
      const msg = `Guru Meditation Error detected${cause ? ` (${cause})` : ""}`;
      throw new Error(msg);
    }
  }

  private SLIP_END = 0xc0;
  private SLIP_ESC = 0xdb;
  private SLIP_ESC_END = 0xdc;
  private SLIP_ESC_ESC = 0xdd;

  /**
   * Take a data array and return the first well formed packet after
   * replacing the escape sequence. Reads at least 8 bytes.
   * @param {number} timeout Timeout read data.
   * @returns {Uint8Array} Formatted packet using SLIP escape sequences.
   */
  async read(timeout: number) {
    let payload: SlipPayload | null = null;
    let isEscaping = false;
    let readBytes: Uint8Array | null = null;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const timeStamp = Date.now();
      readBytes = new Uint8Array(0);
      // Wait for data to be available, but read all available bytes at once
      while (Date.now() - timeStamp < timeout) {
        if (this.buffer.length > 0) {
          // Read all available bytes at once instead of one at a time
          readBytes = this.buffer;
          this.buffer = new Uint8Array(0);
          break;
        } else if (!this.reading || !this.readLoopActive) {
          break;
        } else {
          // Background tabs throttle polling timers. Wake on serial input and
          // keep a timer only for the remaining read timeout.
          await this.waitForNotify(timeout - (Date.now() - timeStamp));
        }
      }
      if (!readBytes || readBytes.length === 0) {
        const msg =
          payload === null
            ? "Serial data stream stopped: Possible serial noise or corruption."
            : "No serial data received.";
        if (this.tracing) {
          this.trace(msg);
        }
        throw new ESPError(msg);
      }

      if (this.tracing) {
        this.trace(`Read ${readBytes.length} bytes: ${this.hexConvert(readBytes)}`);
      }

      for (let i = 0; i < readBytes.length; i++) {
        const byte = readBytes[i];
        if (payload === null) {
          if (byte === this.SLIP_END) {
            payload = new SlipPayload();
          } else {
            if (this.tracing) {
              this.trace(`Read invalid data: ${this.hexConvert(readBytes)}`);
            }
            const remainingData = this.buffer;
            if (this.tracing) {
              this.trace(`Remaining data in serial buffer: ${this.hexConvert(remainingData)}`);
            }
            this.detectPanicHandler(new Uint8Array([...readBytes, ...(remainingData || [])]));
            throw new ESPError(`Invalid head of packet (0x${byte.toString(16)}): Possible serial noise or corruption.`);
          }
        } else if (isEscaping) {
          isEscaping = false;
          if (byte === this.SLIP_ESC_END) {
            payload.push(this.SLIP_END);
          } else if (byte === this.SLIP_ESC_ESC) {
            payload.push(this.SLIP_ESC);
          } else {
            if (this.tracing) {
              this.trace(`Read invalid data: ${this.hexConvert(readBytes)}`);
            }
            const remainingData = this.buffer;
            if (this.tracing) {
              this.trace(`Remaining data in serial buffer: ${this.hexConvert(remainingData)}`);
            }
            this.detectPanicHandler(new Uint8Array([...readBytes, ...(remainingData || [])]));
            throw new ESPError(`Invalid SLIP escape (0xdb, 0x${byte.toString(16)})`);
          }
        } else if (byte === this.SLIP_ESC) {
          isEscaping = true;
        } else if (byte === this.SLIP_END) {
          const packet = payload.bytes();
          if (this.tracing) {
            this.trace(`Received full packet: ${this.hexConvert(packet)}`);
          }
          // Put any remaining bytes after SLIP_END back into the buffer
          if (i + 1 < readBytes.length) {
            const remainingBytes = readBytes.subarray(i + 1);
            this.buffer = this.appendArray(remainingBytes, this.buffer);
          }
          return packet;
        } else {
          payload.push(byte);
        }
      }
    }
  }

  /**
   * Read from serial device without SLIP formatting. Calls onData for each chunk.
   * Stops when isClosed() returns true, the stream ends/errors, or disconnect() is called.
   *
   * The reader is stored on the instance so that disconnect() can cancel a pending
   * read: isClosed() is only evaluated after each chunk arrives, so on an idle
   * device a function-local reader would keep the stream locked forever and make
   * disconnect() block in waitForUnlock().
   * @param {Function} onData Callback for each chunk of data read
   * @param {Function} isClosed Function that returns true when reading should stop (e.g. when console is closed)
   */
  async rawRead(onData: (data: Uint8Array) => void, isClosed: () => boolean): Promise<void> {
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    try {
      if (!this.device.readable) {
        return;
      }
      reader = this.device.readable.getReader();
      this.reader = reader;
      while (!isClosed()) {
        const { value, done } = await reader.read();
        if (done || !value) break;
        if (this.tracing) {
          this.trace(`Read ${value.length} bytes: ${this.hexConvert(value)}`);
        }
        onData(value);
      }
    } catch (error) {
      this.trace(`Error reading from serial port: ${error}`);
      if (error instanceof Error && error.name === "NetworkError" && error.message.includes("device has been lost")) {
        this.trace("Device lost detected (NetworkError)");
        if (this.onDeviceLostCallback) {
          this.onDeviceLostCallback();
        }
      }
    } finally {
      reader?.releaseLock();
      if (this.reader === reader) {
        this.reader = undefined;
      }
      this.notifyWaiters();
    }
  }

  _DTR_state = false;
  /** Undefined until setRTS() or setSignals() has set RTS. A reopen then leaves the line alone. */
  _RTS_state: boolean | undefined = undefined;
  /**
   * Send the RequestToSend (RTS) signal to given state
   * # True for EN=LOW, chip in reset and False EN=HIGH, chip out of reset
   * @param {boolean} state Boolean state to set the signal
   */
  async setRTS(state: boolean) {
    await this.device.setSignals({ requestToSend: state });
    this._RTS_state = state;
    // # Work-around for adapters on Windows using the usbser.sys driver:
    // # generate a dummy change to DTR so that the set-control-line-state
    // # request is sent with the updated RTS state and the same DTR state
    // Referenced to esptool.py
    await this.setDTR(this._DTR_state);
  }

  /**
   * Send the dataTerminalReady (DTS) signal to given state
   * # True for IO0=LOW, chip in reset and False IO0=HIGH
   * @param {boolean} state Boolean state to set the signal
   */
  async setDTR(state: boolean) {
    await this.device.setSignals({ dataTerminalReady: state });
    this._DTR_state = state;
  }

  /**
   * Set the device signals to given states
   * # True for IO0=LOW, chip in reset and False IO0=HIGH
   * @param {boolean} dtr dataTerminalReady (DTS) signal boolean state
   * @param {boolean} rts requestToSend (RTS) signal boolean state
   * @param {boolean} breakSignal break signal boolean state
   */
  async setSignals(dtr?: boolean, rts?: boolean, breakSignal?: boolean) {
    await this.device.setSignals({ dataTerminalReady: dtr, requestToSend: rts, break: breakSignal });
    if (dtr !== undefined) {
      this._DTR_state = dtr;
    }
    if (rts !== undefined) {
      this._RTS_state = rts;
    }
  }

  /**
   * Connect to serial device using the Webserial open method.
   * When `serialOptions.bufferSize` is omitted, the port opens with a 64 KiB buffer.
   * Chrome's default of 255 bytes drops bytes on large high-baud transfers.
   * @param {number} baud Number baud rate for serial connection. Default is 115200.
   * @param {SerialOptions} serialOptions Serial options. `bufferSize` overrides the 64 KiB default.
   */
  async connect(baud = 115200, serialOptions: SerialOptions = {}) {
    await this.device.open({
      baudRate: baud,
      dataBits: serialOptions?.dataBits,
      stopBits: serialOptions?.stopBits,
      bufferSize: serialOptions?.bufferSize ?? DEFAULT_SERIAL_BUFFER_SIZE,
      parity: serialOptions?.parity,
      flowControl: serialOptions?.flowControl,
    });
    this.baudrate = baud;
  }

  /**
   * Change the host-side baud rate, preferring an in-place capability when the
   * serial-port implementation provides one.
   * @param {number} baud New baud rate.
   * @param {SerialOptions} serialOptions Options to preserve when a reopen is required.
   * @param {boolean} restoreSignals When false, leave RTS and DTR alone after a reopen.
   * Native USB-OTG uses those lines as CDC control signals, and forcing DTR false drops the device.
   * UART adapters pass true so the auto-reset circuit is restored RTS, then DTR.
   * @returns {boolean} True when the port had to be closed and reopened.
   */
  async changeBaudrate(baud: number, serialOptions: SerialOptions = {}, restoreSignals = true): Promise<boolean> {
    const configurableDevice = this.device as BaudRateConfigurablePort;
    if (typeof configurableDevice.setBaudRate === "function") {
      if (this.tracing) {
        this.trace(`Changing host baud rate to ${baud} in place`);
      }
      await configurableDevice.setBaudRate(baud);
      this.baudrate = baud;
      return false;
    }

    if (this.tracing) {
      this.trace(`Reopening serial port at ${baud} baud`);
    }
    const rts = this._RTS_state;
    const dtr = this._DTR_state;
    await this.disconnect();
    await this.connect(baud, serialOptions);
    if (restoreSignals && rts !== undefined && serialOptions.flowControl !== "hardware") {
      // Restore RTS before DTR. Releasing DTR first can assert reset on auto-reset circuits.
      await this.device.setSignals({ requestToSend: rts });
      await this.setDTR(dtr);
    }
    this.readLoop();
    return true;
  }

  /**
   * Wait until the readable and writable streams are unlocked.
   * Gives up after 2 seconds so a stuck reader cannot block close() forever.
   * @param {number} timeout Retained for compatibility. Unlock waits wake when a stream lock is released.
   */
  async waitForUnlock(timeout: number) {
    const deadline = Date.now() + 2000;
    while (this.device.readable?.locked || this.device.writable?.locked) {
      if (Date.now() >= deadline) {
        throw new ESPError("Serial streams did not unlock before closing the port");
      }
      await this.waitForNotify(Math.min(timeout, deadline - Date.now()));
    }
  }

  /**
   * Disconnect from serial device by running SerialPort.close() after streams unlock.
   * A second call is a no-op once the port is closed, so a failed baud reopen can disconnect again.
   */
  async disconnect() {
    if (!this.baudrate) {
      return;
    }
    this.reading = false;
    this.flushInput();
    this.notifyWaiters();
    if (this.device.readable?.locked && this.reader) {
      // The read loop can release its lock before the driver's cancel promise settles.
      this.reader.cancel().catch((error) => this.trace("Serial reader cancellation failed: " + error));
    }
    await this.waitForUnlock(10);
    await this.readLoopPromise;
    await this.device.close();
    this.reader = undefined;
    this.baudrate = 0;
    this.flushInput();
  }
}

export { Transport };
