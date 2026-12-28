import {
  ESPError,
  MissingChipIdError,
  UnexpectedChipIdError,
  UnexpectedChipMagicError,
  UnsupportedCommandError,
} from "./types/error.js";
import { Data, deflate, Inflate } from "pako";
import { Transport, SerialOptions } from "./webserial.js";
import { ROM } from "./targets/rom.js";
import { ClassicReset, CustomReset, HardReset, ResetConstructors, ResetStrategy, UsbJtagSerialReset } from "./reset.js";
import { getStubJsonByChipName } from "./stubFlasher.js";
import { md5 } from "./md5.js";
import { padTo, sleep } from "./util.js";
import { IEspLoaderTerminal } from "./types/loaderTerminal.js";
import { LoaderOptions } from "./types/loaderOptions.js";
import { FlashOptions } from "./types/flashOptions.js";
import { After, Before } from "./types/resetModes.js";
import { FlashFreqValues, FlashModeValues, FlashSizeValues } from "./types/arguments.js";
import { loadFirmwareImage } from "./image/index.js";
import { BaseFirmwareImage } from "./image/base.js";
import { ESP32FirmwareImage } from "./image/esp32.js";
import { CHIP_DEFS, ROM_LIST } from "./targets/index.js";
import { parseSecurityFlags, SecurityInfo } from "./types/securityInfo.js";

/**
 * Callback function type for handling packets received during flash memory read operations.
 * @callback FlashReadCallback
 * @param {Uint8Array} packet - The data packet received from the flash memory.
 * @param {number} progress - The current progress of the read operation in bytes.
 * @param {number} totalSize - The total size of the data to be read in bytes.
 */
export type FlashReadCallback = ((packet: Uint8Array, progress: number, totalSize: number) => void) | null;

/** Espressif USB vendor ID used by native USB-Serial/JTAG and USB-OTG. */
export const ESPRESSIF_VID = 0x303a;

/** Default USB product ID for Espressif USB-Serial/JTAG. */
export const USB_JTAG_SERIAL_PID = 0x1001;

/**
 * Return the chip ROM based on the given magic number
 * @param {number} magic - magic hex number to select ROM.
 * @returns {ROM} The chip ROM class related to given magic hex number.
 */
async function magic2Chip(magic: number): Promise<ROM | null> {
  switch (magic) {
    case 0x00f01d83: {
      const { ESP32ROM } = await import("./targets/esp32.js");
      return new ESP32ROM();
    }
    case 0xc21e06f:
    case 0x6f51306f:
    case 0x7c41a06f: {
      const { ESP32C2ROM } = await import("./targets/esp32c2.js");
      return new ESP32C2ROM();
    }
    case 0x6921506f:
    case 0x1b31506f:
    case 0x4881606f:
    case 0x4361606f: {
      const { ESP32C3ROM } = await import("./targets/esp32c3.js");
      return new ESP32C3ROM();
    }
    case 0x2ce0806f: {
      const { ESP32C6ROM } = await import("./targets/esp32c6.js");
      return new ESP32C6ROM();
    }
    case 0x2421606f:
    case 0x33f0206f:
    case 0x4f81606f: {
      const { ESP32C61ROM } = await import("./targets/esp32c61.js");
      return new ESP32C61ROM();
    }
    case 0x1101406f:
    case 0x63e1406f:
    case 0x5fd1406f:
    case 0x30e1706f: {
      const { ESP32C5ROM } = await import("./targets/esp32c5.js");
      return new ESP32C5ROM();
    }
    case 0xd7b73e80:
    case 0x97e30068: {
      const { ESP32H2ROM } = await import("./targets/esp32h2.js");
      return new ESP32H2ROM();
    }
    case 0x09: {
      const { ESP32S3ROM } = await import("./targets/esp32s3.js");
      return new ESP32S3ROM();
    }
    case 0x000007c6: {
      const { ESP32S2ROM } = await import("./targets/esp32s2.js");
      return new ESP32S2ROM();
    }
    case 0xfff0c101: {
      const { ESP8266ROM } = await import("./targets/esp8266.js");
      return new ESP8266ROM();
    }
    case 0x0:
    case 0x0addbad0:
    case 0x7039ad9: {
      const { ESP32P4ROM } = await import("./targets/esp32p4.js");
      return new ESP32P4ROM();
    }
    default:
      return null;
  }
}

export class ESPLoader {
  ESP_RAM_BLOCK = 0x1800;
  ESP_FLASH_BEGIN = 0x02;
  ESP_FLASH_DATA = 0x03;
  ESP_FLASH_END = 0x04;
  ESP_MEM_BEGIN = 0x05;
  ESP_MEM_END = 0x06;
  ESP_MEM_DATA = 0x07;
  ESP_WRITE_REG = 0x09;
  ESP_READ_REG = 0x0a;

  ESP_SPI_ATTACH = 0x0d;
  ESP_CHANGE_BAUDRATE = 0x0f;
  ESP_FLASH_DEFL_BEGIN = 0x10;
  ESP_FLASH_DEFL_DATA = 0x11;
  ESP_FLASH_DEFL_END = 0x12;
  ESP_SPI_FLASH_MD5 = 0x13;

  ESP_GET_SECURITY_INFO = 0x14;

  // Only Stub supported commands
  ESP_ERASE_FLASH = 0xd0;
  ESP_ERASE_REGION = 0xd1;
  ESP_READ_FLASH = 0xd2;
  ESP_RUN_USER_CODE = 0xd3;

  ESP_IMAGE_MAGIC = 0xe9;
  ESP_CHECKSUM_MAGIC = 0xef;

  // Response code(s) sent by ROM
  ROM_INVALID_RECV_MSG = 0x05; // response if an invalid message is received

  DEFAULT_TIMEOUT = 3000;
  ERASE_REGION_TIMEOUT_PER_MB = 30000;
  ERASE_WRITE_TIMEOUT_PER_MB = 40000;
  MD5_TIMEOUT_PER_MB = 8000;
  CHIP_ERASE_TIMEOUT = 120000;
  FLASH_READ_TIMEOUT = 100000;
  MAX_TIMEOUT = this.CHIP_ERASE_TIMEOUT * 2;

  WRITE_BLOCK_ATTEMPTS = 3;
  WRITE_BLOCK_RETRY_DELAY_MS = 150;

  SPI_ADDR_REG_MSB = true;

  CHIP_DETECT_MAGIC_REG_ADDR = 0x40001000;

  DETECTED_FLASH_SIZES: { [key: number]: string } = {
    0x12: "256KB",
    0x13: "512KB",
    0x14: "1MB",
    0x15: "2MB",
    0x16: "4MB",
    0x17: "8MB",
    0x18: "16MB",
    0x19: "32MB",
    0x1a: "64MB",
    0x1b: "128MB",
    0x1c: "256MB",
    0x20: "64MB",
    0x21: "128MB",
    0x22: "256MB",
    0x32: "256KB",
    0x33: "512KB",
    0x34: "1MB",
    0x35: "2MB",
    0x36: "4MB",
    0x37: "8MB",
    0x38: "16MB",
    0x39: "32MB",
    0x3a: "64MB",
  };

  chip!: ROM;
  IS_STUB: boolean;
  FLASH_WRITE_SIZE: number;
  secureDownloadMode = false;
  private securityInfoCache: SecurityInfo | null = null;

  public transport: Transport;
  private baudrate: number;
  private serialOptions?: SerialOptions;
  private terminal?: IEspLoaderTerminal;
  private romBaudrate = 115200;
  private debugLogging = false;
  private syncStubDetected = false;
  private resetConstructors: ResetConstructors;

  /**
   * Create a new ESPLoader to perform serial communication
   * such as read/write flash memory and registers using a LoaderOptions object.
   * @param {LoaderOptions} options - LoaderOptions object argument for ESPLoader.
   * ```
   * const myLoader = new ESPLoader({ transport: Transport, baudrate: number, terminal?: IEspLoaderTerminal });
   * ```
   */
  constructor(options: LoaderOptions) {
    this.IS_STUB = false;
    this.FLASH_WRITE_SIZE = 0x4000;

    this.transport = options.transport;
    this.baudrate = options.baudrate;
    if (typeof options.romBaudrate !== "undefined") {
      this.romBaudrate = options.romBaudrate;
    }
    this.resetConstructors = {
      classicReset: (transport, resetDelay) => new ClassicReset(transport, resetDelay),
      customReset: (transport, sequenceString) => new CustomReset(transport, sequenceString),
      hardReset: (transport, usingUsbOtg) => new HardReset(transport, usingUsbOtg),
      usbJTAGSerialReset: (transport) => new UsbJtagSerialReset(transport),
    };
    if (options.serialOptions) {
      this.serialOptions = options.serialOptions;
    }
    if (options.terminal) {
      this.terminal = options.terminal;
      this.terminal.clean();
    }
    if (typeof options.debugLogging !== "undefined") {
      this.debugLogging = options.debugLogging;
    }
    if (options.port) {
      this.transport = new Transport(options.port);
    }

    if (typeof options.enableTracing !== "undefined") {
      this.transport.tracing = options.enableTracing;
    }

    if (options.resetConstructors?.classicReset) {
      this.resetConstructors.classicReset = options.resetConstructors?.classicReset;
    }
    if (options.resetConstructors?.customReset) {
      this.resetConstructors.customReset = options.resetConstructors?.customReset;
    }
    if (options.resetConstructors?.hardReset) {
      this.resetConstructors.hardReset = options.resetConstructors?.hardReset;
    }
    if (options.resetConstructors?.usbJTAGSerialReset) {
      this.resetConstructors.usbJTAGSerialReset = options.resetConstructors?.usbJTAGSerialReset;
    }

    this.info("esptool.js");
    this.info("Serial port " + this.transport.getInfo());
  }

  /**
   * Write to ESP Loader constructor's terminal with or without new line.
   * @param {string} str - String to write.
   * @param {boolean} withNewline - Add new line at the end ?
   */
  write(str: string, withNewline = true) {
    if (this.terminal) {
      if (withNewline) {
        this.terminal.writeLine(str);
      } else {
        this.terminal.write(str);
      }
    } else {
      // eslint-disable-next-line no-console
      console.log(str);
    }
  }

  /**
   * Write error message to ESP Loader constructor's terminal with or without new line.
   * @param {string} str - String to write.
   * @param {boolean} withNewline - Add new line at the end ?
   */
  error(str: string, withNewline = true) {
    this.write(`Error: ${str}`, withNewline);
  }

  /**
   * Write information message to ESP Loader constructor's terminal with or without new line.
   * @param {string} str - String to write.
   * @param {boolean} withNewline - Add new line at the end ?
   */
  info(str: string, withNewline = true) {
    this.write(str, withNewline);
  }

  /**
   * Write debug message to ESP Loader constructor's terminal with or without new line.
   * @param {string} str - String to write.
   * @param {boolean} withNewline - Add new line at the end ?
   */
  debug(str: string, withNewline = true) {
    if (this.debugLogging) {
      this.write(`Debug: ${str}`, withNewline);
    }
  }

  /**
   * Convert short integer to byte array
   * @param {number} i - Number to convert.
   * @returns {Uint8Array} Byte array.
   */
  _shortToBytearray(i: number) {
    return new Uint8Array([i & 0xff, (i >> 8) & 0xff]);
  }

  /**
   * Convert an integer to byte array
   * @param {number} i - Number to convert.
   * @returns {ROM} The chip ROM class related to given magic hex number.
   */
  _intToByteArray(i: number): Uint8Array {
    return new Uint8Array([i & 0xff, (i >> 8) & 0xff, (i >> 16) & 0xff, (i >> 24) & 0xff]);
  }

  /**
   * Convert a byte array to integer.
   * @param {number} i - Number to convert.
   * @param {number} j - Number to convert.
   * @param {number} k - Number to convert.
   * @param {number} l - Number to convert.
   * @returns {number} Return a integer number.
   */
  _byteArrayToInt(i: number, j: number, k: number, l: number) {
    return i | (j << 8) | (k << 16) | (l << 24);
  }

  /**
   * Append a buffer array after another buffer array
   * @param {Uint8Array} arr1 - First array buffer.
   * @param {Uint8Array} arr2 - magic hex number to select ROM.
   * @returns {Uint8Array} Return a 8 bit unsigned array.
   */
  _appendArray(arr1: Uint8Array, arr2: Uint8Array) {
    const c = new Uint8Array(arr1.length + arr2.length);
    c.set(arr1, 0);
    c.set(arr2, arr1.length);
    return c;
  }

  /**
   * Use the device serial port read function with given timeout to create a valid packet.
   * @param {number} op Operation number
   * @param {number} timeout timeout number in milliseconds
   * @returns {[number, Uint8Array]} valid response packet.
   */
  async readPacket(op: number | null = null, timeout = this.DEFAULT_TIMEOUT): Promise<[number, Uint8Array]> {
    // Check up-to next 100 packets for valid response packet
    for (let i = 0; i < 100; i++) {
      const p = await this.transport.read(timeout);
      if (!p || p.length < 8) {
        continue;
      }
      const resp = p[0];
      if (resp !== 1) {
        continue;
      }
      const opRet = p[1];
      const val = this._byteArrayToInt(p[4], p[5], p[6], p[7]);
      const data = p.slice(8);
      if (resp == 1) {
        if (op == null || opRet == op) {
          return [val, data];
        } else if (data[0] != 0 && data[1] == this.ROM_INVALID_RECV_MSG) {
          // The ROM repeats an unsupported command response 8 times; flushing
          // alone leaves the rest in flight, desyncing the next command.
          await this.transport.drainInput();
          throw new UnsupportedCommandError();
        }
      }
    }
    throw new ESPError("invalid response");
  }

  /**
   * Write a serial command to the chip
   * @param {number} op - Operation number
   * @param {Uint8Array} data - Unsigned 8 bit array
   * @param {number} chk - channel number
   * @param {boolean} waitResponse - wait for response ?
   * @param {number} timeout - timeout number in milliseconds
   * @returns {Promise<[number, Uint8Array]>} Return a number and a 8 bit unsigned integer array.
   */
  async command(
    op: number | null = null,
    data: Uint8Array = new Uint8Array(0),
    chk = 0,
    waitResponse = true,
    timeout = this.DEFAULT_TIMEOUT,
  ): Promise<[number, Uint8Array]> {
    if (op != null) {
      // Discard any stale input before sending: leftover bytes (e.g. an
      // extra ack packet from a fire-and-forget write) would otherwise be
      // read as this command's response, desyncing the protocol — observed
      // as flashMd5sum/readFlash returning constant junk right after a
      // completed writeFlash.
      this.transport.flushInput();
      if (this.transport.tracing) {
        this.transport.trace(
          `command op:0x${op.toString(16).padStart(2, "0")} data len=${data.length} wait_response=${
            waitResponse ? 1 : 0
          } timeout=${(timeout / 1000).toFixed(3)} data=${this.transport.hexConvert(data)}`,
        );
      }

      const pkt = new Uint8Array(8 + data.length);
      pkt[0] = 0x00;
      pkt[1] = op;
      pkt[2] = this._shortToBytearray(data.length)[0];
      pkt[3] = this._shortToBytearray(data.length)[1];
      pkt[4] = this._intToByteArray(chk)[0];
      pkt[5] = this._intToByteArray(chk)[1];
      pkt[6] = this._intToByteArray(chk)[2];
      pkt[7] = this._intToByteArray(chk)[3];

      let i;
      for (i = 0; i < data.length; i++) {
        pkt[8 + i] = data[i];
      }
      await this.transport.write(pkt);
    }

    if (!waitResponse) {
      return [0, new Uint8Array(0)];
    }

    return this.readPacket(op, timeout);
  }

  /**
   * Read a register from chip.
   * @param {number} addr - Register address number
   * @param {number} timeout - Timeout in milliseconds (Default: 3000ms)
   * @returns {number} - Command number value
   */
  async readReg(addr: number, timeout = this.DEFAULT_TIMEOUT) {
    this.debug(`Read Register:${this.toHex(addr)}`);
    const pkt = this._intToByteArray(addr);
    const val = await this.command(this.ESP_READ_REG, pkt, undefined, undefined, timeout);
    this.debug(`Read Register Value:${val[0]}`);
    return val[0];
  }

  /**
   * Write a number value to register address in chip.
   * @param {number} addr - Register address number
   * @param {number} value - Number value to write in register
   * @param {number} mask - Hex number for mask
   * @param {number} delayUs Delay number
   * @param {number} delayAfterUs Delay after previous delay
   */
  async writeReg(addr: number, value: number, mask = 0xffffffff, delayUs = 0, delayAfterUs = 0) {
    let pkt = this._appendArray(this._intToByteArray(addr), this._intToByteArray(value));
    pkt = this._appendArray(pkt, this._intToByteArray(mask));
    pkt = this._appendArray(pkt, this._intToByteArray(delayUs));

    if (delayAfterUs > 0) {
      pkt = this._appendArray(pkt, this._intToByteArray(this.chip.UART_DATE_REG_ADDR));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, this._intToByteArray(delayAfterUs));
    }

    await this.checkCommand("write target memory", this.ESP_WRITE_REG, pkt);
  }

  /**
   * Sync chip by sending sync command.
   * @returns {[number, Uint8Array]} Command result
   */
  async sync() {
    this.debug("Sync");
    const cmd = new Uint8Array(36);
    let i;
    cmd[0] = 0x07;
    cmd[1] = 0x07;
    cmd[2] = 0x12;
    cmd[3] = 0x20;
    for (i = 0; i < 32; i++) {
      cmd[4 + i] = 0x55;
    }

    try {
      let resp = await this.command(0x08, cmd, undefined, undefined, 100);
      // ROM bootloaders send some non-zero "val" response. The flasher stub sends 0.
      // If we receive 0 then it probably indicates that the chip wasn't or couldn't be
      // reset properly and esptool is talking to the flasher stub.
      this.syncStubDetected = resp[0] === 0;

      for (let i = 0; i < 7; i++) {
        resp = await this.readPacket(0x08, 100);
        this.syncStubDetected = this.syncStubDetected && resp[0] === 0;
      }
      return resp;
    } catch (e) {
      this.debug("Sync err " + e);
      throw e;
    }
  }

  /**
   * Attempt to connect to the chip by sending a reset sequence and later a sync command.
   * @param {string} mode - Reset mode to use
   * @param {ResetStrategy} resetStrategy - Reset strategy class to use for connect
   * @returns {string} - Returns 'success' or 'error' message.
   */
  async _connectAttempt(mode = "default_reset", resetStrategy: ResetStrategy | null): Promise<string> {
    this.debug("_connect_attempt " + mode);
    if (resetStrategy) {
      await resetStrategy.reset();
    }
    const readBytes = this.transport.peek();

    const binaryString = Array.from(readBytes, (byte) => String.fromCharCode(byte)).join("");
    const regex = /boot:(0x[0-9a-fA-F]+)([\s\S]*?waiting for download)?/;
    const match = binaryString.match(regex);

    let bootLogDetected = false,
      bootMode = "",
      downloadMode = false;
    if (match) {
      bootLogDetected = true;
      bootMode = match[1];
      downloadMode = !!match[2];
    }
    this.debug(`bootMode:${bootMode} downloadMode:${downloadMode}`);
    let lastError = "";

    for (let i = 0; i < 5; i++) {
      try {
        this.debug(`Sync connect attempt ${i}`);
        this.transport.flushInput();
        const resp = await this.sync();
        this.debug(resp[0].toString());
        return "success";
      } catch (error) {
        this.debug(`Error at sync ${error}`);
        if (error instanceof Error) {
          lastError = error.message;
        } else if (typeof error === "string") {
          lastError = error;
        } else {
          lastError = JSON.stringify(error);
        }
      }
    }

    if (bootLogDetected) {
      lastError = `Wrong boot mode detected (${bootMode}).
        This chip needs to be in download mode.`;
      if (downloadMode) {
        lastError = `Download mode successfully detected, but getting no sync reply:
           The serial TX path seems to be down.`;
      }
    }

    return lastError;
  }

  /**
   * True when Web Serial reports Espressif USB-Serial/JTAG VID/PID.
   * Safe before chip identify/sync (no register reads).
   * @returns {boolean} True when the port VID/PID is Espressif USB-Serial/JTAG.
   */
  usesUsbJtagSerial(): boolean {
    return this.transport.getVid() === ESPRESSIF_VID && this.transport.getPid() === USB_JTAG_SERIAL_PID;
  }

  private isUsbJtagSerialPort(): boolean {
    return this.usesUsbJtagSerial();
  }

  /**
   * True when sync() talked to a flasher stub that was already running.
   * @returns {boolean} True when the stub was already running at connect time.
   */
  detectedRunningStub(): boolean {
    return this.syncStubDetected;
  }

  /**
   * True if the host sees this port as Espressif USB-OTG (VID/PID match).
   * Falls back to the chip UARTDEV_BUF_NO helper when Web Serial omits IDs
   * or the USB product ID was customized.
   */
  async usesUsbOtg(): Promise<boolean> {
    const vid = this.transport.getVid();
    const pid = this.transport.getPid();
    if (vid === ESPRESSIF_VID && this.chip.IMAGE_CHIP_ID != null && pid === this.chip.IMAGE_CHIP_ID) {
      return true;
    }
    if (vid === ESPRESSIF_VID && pid === USB_JTAG_SERIAL_PID) {
      return false;
    }
    if (vid !== undefined && vid !== ESPRESSIF_VID) {
      return false;
    }
    if (typeof this.chip.usesUsbOtg === "function") {
      return await this.chip.usesUsbOtg(this);
    }
    if (typeof this.chip.usingUsbOtg === "function") {
      return await this.chip.usingUsbOtg(this);
    }
    return false;
  }

  /**
   * Cap ROM stub upload to 0x800 on USB-OTG chips.
   * Applied when USB-OTG is detected, and when the host reports no VID/PID,
   * because USB-OTG cannot be ruled out. UART bridges accept the smaller
   * blocks. Flash writes after the stub is running are not changed here.
   */
  private async applyUsbOtgRomBlock(): Promise<void> {
    if (this.IS_STUB || !this.chip.USB_OTG_SUPPORTED) {
      return;
    }
    const vid = this.transport.getVid();
    const pid = this.transport.getPid();
    const noVidPid = vid === undefined && pid === undefined;
    if (!noVidPid && !(await this.usesUsbOtg())) {
      return;
    }
    this.ESP_RAM_BLOCK = 0x800;
    this.debug("Using 0x800 ROM block size for USB-OTG stub upload");
  }

  /**
   * Cap FLASH_WRITE_SIZE to USB_RAM_BLOCK when the stub is talking over
   * USB-OTG. Matches esptool.py's stub USB buffer limit; USB-Serial/JTAG
   * and USB-UART bridges keep the 16 KB default.
   */
  private async applyUsbFlashWriteSize() {
    const usbRamBlock = this.chip.USB_RAM_BLOCK;
    if (!usbRamBlock) {
      return;
    }
    if (await this.usesUsbOtg()) {
      this.FLASH_WRITE_SIZE = usbRamBlock;
      this.debug(`Using USB_RAM_BLOCK (0x${usbRamBlock.toString(16)}) for FLASH_WRITE_SIZE (USB-OTG)`);
    }
  }

  /**
   * Constructs a sequence of reset strategies based on the OS,
   * used ESP chip, external settings, and environment variables.
   * Returns a tuple of one or more reset strategies to be tried sequentially.
   * @param {string} mode - Reset mode to use
   * @returns {ResetStrategy[]} - Array of reset strategies
   */
  constructResetSequence(mode: Before): ResetStrategy[] {
    if (mode === "no_reset") {
      return [];
    }
    if (mode === "usb_reset" || this.isUsbJtagSerialPort()) {
      // Custom reset sequence, which is required when the device
      // is connecting via its USB-JTAG-Serial peripheral
      if (this.resetConstructors.usbJTAGSerialReset) {
        this.debug("using USB JTAG Serial Reset");
        return [this.resetConstructors.usbJTAGSerialReset(this.transport)];
      }
    } else {
      const DEFAULT_RESET_DELAY = 50;
      const EXTRA_DELAY = DEFAULT_RESET_DELAY + 500;
      if (this.resetConstructors.classicReset) {
        this.debug("using Classic Serial Reset");
        return [
          this.resetConstructors.classicReset(this.transport, DEFAULT_RESET_DELAY),
          this.resetConstructors.classicReset(this.transport, EXTRA_DELAY),
        ];
      }
    }

    return [];
  }

  /**
   * Open the serial port and sync with the ROM bootloader.
   * Does not identify the chip.
   * @param {Before} mode - Reset mode to use. Example: 'default_reset' | 'no_reset'
   * @param {number} attempts - Number of connection attempts
   */
  private async openAndSync(mode: Before, attempts: number) {
    this.securityInfoCache = null;
    let resp;
    this.info("Connecting...", false);
    await this.transport.connect(this.romBaudrate, this.serialOptions);
    this.transport.readLoop();
    const resetSequences = this.constructResetSequence(mode);
    for (let i = 0; i < attempts; i++) {
      const resetSequence = resetSequences.length > 0 ? resetSequences[i % resetSequences.length] : null;
      resp = await this._connectAttempt(mode, resetSequence);
      if (resp === "success") {
        break;
      }
    }
    if (resp !== "success") {
      throw new ESPError("Failed to connect with the device");
    }
    this.debug("Connect attempt successful.");
    this.info("\n\r", false);
  }

  /**
   * Perform a connection to chip.
   * @param {string} mode - Reset mode to use. Example: 'default_reset' | 'no_reset'
   * @param {number} attempts - Number of connection attempts
   * @param {boolean} detecting - Detect the connected chip
   */
  async connect(mode: Before = "default_reset", attempts = 7, detecting = true) {
    await this.openAndSync(mode, attempts);
    if (!detecting) {
      return;
    }

    this.info("Detecting chip type... ");
    try {
      this.applyDetectedChip(await this.identifyChip());
    } catch (error) {
      if (error instanceof UnexpectedChipIdError || error instanceof UnexpectedChipMagicError) {
        throw error;
      }
      if (!(error instanceof ESPError)) {
        throw error;
      }
      this.info(" Autodetection failed, trying again...");
      await this.transport.disconnect();
      await this.openAndSync(mode, attempts);
      this.info("Detecting chip type... ");
      this.applyDetectedChip(await this.identifyChipByMagic());
    }
  }

  /**
   * Identify the connected chip using GET_SECURITY_INFO chip-id, then magic-register fallback.
   * @returns {Promise<ROM>} Detected chip ROM
   */
  private async identifyChip(): Promise<ROM> {
    try {
      const chipId = await this.getChipId();
      const chip = this.romFromChipId(chipId);
      if (chip === null) {
        throw new UnexpectedChipIdError(chipId);
      }
      await this.readSecureDownloadMode();
      return chip;
    } catch (error) {
      if (error instanceof UnexpectedChipIdError) {
        throw error;
      }
      if (error instanceof UnsupportedCommandError || error instanceof MissingChipIdError) {
        this.debug("GET_SECURITY_INFO not supported, falling back to magic value");
      } else {
        throw error;
      }
    }
    return this.identifyChipByMagic();
  }

  /**
   * Map a GET_SECURITY_INFO chip ID to a registered ROM instance.
   * @param {number} chipId Chip ID from GET_SECURITY_INFO
   * @returns {ROM | null} Matching ROM, or null if the ID is unknown
   */
  private romFromChipId(chipId: number): ROM | null {
    for (const cls of ROM_LIST) {
      // ESP8266/ESP32: command unsupported; ESP32-S2: no chip-id in the payload
      if (cls.USES_MAGIC_VALUE) {
        continue;
      }
      if (chipId === cls.IMAGE_CHIP_ID) {
        return cls;
      }
    }
    return null;
  }

  /**
   * Read GET_SECURITY_INFO flags and update secure download mode.
   * @returns {Promise<boolean>} Whether secure download mode is enabled
   */
  private async readSecureDownloadMode(): Promise<boolean> {
    const securityInfo = await this.getSecurityInfo();
    this.secureDownloadMode = securityInfo.parsedFlags.SECURE_DOWNLOAD_ENABLE;
    return this.secureDownloadMode;
  }

  /**
   * Identify the chip from the magic register, or ESP32-S2 in secure download mode.
   * @returns {Promise<ROM>} Detected chip ROM
   */
  private async identifyChipByMagic(): Promise<ROM> {
    try {
      return await this.chipFromMagicValue();
    } catch (error) {
      if (error instanceof UnsupportedCommandError) {
        // ESP32-S2 supports GET_SECURITY_INFO but not magic-register reads in SDM
        await this.readSecureDownloadMode();
        return CHIP_DEFS.esp32s2;
      }
      throw error;
    }
  }

  /**
   * Store the detected ROM on the loader.
   * @param {ROM} chip Detected chip ROM
   */
  private applyDetectedChip(chip: ROM) {
    this.chip = chip;
    if (chip.SPI_ADDR_REG_MSB !== undefined) {
      this.SPI_ADDR_REG_MSB = chip.SPI_ADDR_REG_MSB;
    }
  }

  private async chipFromMagicValue(): Promise<ROM> {
    const chipMagicValue = (await this.readReg(this.CHIP_DETECT_MAGIC_REG_ADDR)) >>> 0;
    this.debug("Chip Magic " + chipMagicValue.toString(16));
    const chip = await magic2Chip(chipMagicValue);
    if (chip === null) {
      throw new UnexpectedChipMagicError(chipMagicValue);
    }
    return chip;
  }

  /**
   * Read GET_SECURITY_INFO (0x14): flags, flash crypt count, key purposes, chip id, API version.
   * Tries the 20-byte layout first (ESP32-S3 and later), then 12 bytes (ESP32-S2).
   * @param {boolean} cache Return a previously parsed result when available
   * @returns {Promise<SecurityInfo>} Parsed security information
   */
  async getSecurityInfo(cache = true): Promise<SecurityInfo> {
    if (cache && this.securityInfoCache !== null) {
      return this.securityInfoCache;
    }

    let res: Uint8Array;
    let esp32s2 = false;
    try {
      res = (await this.checkCommand(
        "get security info",
        this.ESP_GET_SECURITY_INFO,
        new Uint8Array(0),
        0,
        20,
      )) as Uint8Array;
    } catch (error) {
      if (error instanceof UnsupportedCommandError) {
        // ESP8266 and ESP32 have no such command, let the caller fall back
        throw error;
      }
      res = (await this.checkCommand(
        "get security info",
        this.ESP_GET_SECURITY_INFO,
        new Uint8Array(0),
        0,
        12,
      )) as Uint8Array;
      esp32s2 = true;
    }

    const flags = this._byteArrayToInt(res[0], res[1], res[2], res[3]) >>> 0;
    const securityInfo: SecurityInfo = {
      flags,
      flashCryptCnt: res[4],
      keyPurposes: Array.from(res.slice(5, 12)),
      chipId: esp32s2 ? null : this._byteArrayToInt(res[12], res[13], res[14], res[15]) >>> 0,
      apiVersion: esp32s2 ? null : this._byteArrayToInt(res[16], res[17], res[18], res[19]) >>> 0,
      parsedFlags: parseSecurityFlags(flags),
    };

    this.securityInfoCache = securityInfo;
    return securityInfo;
  }

  /**
   * Get the CHIP ID from ESP_GET_SECURITY_INFO.
   * @returns {number} Chip ID number
   */
  async getChipId(): Promise<number> {
    const chipId = (await this.getSecurityInfo()).chipId;
    if (chipId === null) {
      throw new MissingChipIdError();
    }
    this.debug("get_chip_id " + chipId.toString(16));
    return chipId;
  }

  /**
   * Connect and detect the existing chip.
   * @param {string} mode Reset mode to use for connection.
   * @param {number} attempts - Number of connection attempts
   */
  async detectChip(mode: Before = "default_reset", attempts = 7) {
    await this.connect(mode, attempts, true);
    if (this.chip != null) {
      this.info(this.chip.CHIP_NAME);
    } else {
      this.info("unknown chip! detectchip has failed.");
    }
  }

  /**
   * Execute the command and check the command response.
   * @param {string} opDescription Command operation description.
   * @param {number} op Command operation number
   * @param {Uint8Array} data Command value
   * @param {number} chk Checksum to use
   * @param {number} responseDataLength Length of the response data to expect
   * @param {number} timeout TImeout number in milliseconds (ms)
   * @returns {number} Command result
   */
  async checkCommand(
    opDescription = "",
    op: number | null = null,
    data: Uint8Array = new Uint8Array(0),
    chk = 0,
    responseDataLength = 0,
    timeout = this.DEFAULT_TIMEOUT,
  ) {
    this.debug("check_command " + opDescription);
    const STATUS_BYTES_LENGTH = 2;

    const resp = await this.command(op, data, chk, undefined, timeout);

    if (resp && resp[1] && resp[1].length < responseDataLength + STATUS_BYTES_LENGTH) {
      const statusBytes = resp[1].slice(0, 2);
      if (statusBytes[0] !== 0) {
        throw new ESPError(`Failed to ${opDescription} failed with status ${statusBytes}`);
      } else {
        throw new ESPError(`Failed to ${opDescription}.\n Only got ${resp[1].length} bytes of data.`);
      }
    }

    const statusBytes = resp[1].slice(responseDataLength, responseDataLength + STATUS_BYTES_LENGTH);

    if (statusBytes[0] !== 0) {
      throw new ESPError(`Failed to ${opDescription} failed with status ${statusBytes}`);
    }

    if (responseDataLength > 0) {
      return resp[1].slice(0, responseDataLength);
    } else {
      return resp[0];
    }
  }

  /**
   * Start downloading an application image to RAM
   * @param {number} size Image size number
   * @param {number} blocks Number of data blocks
   * @param {number} blocksize Size of each data block
   * @param {number} offset Image offset number
   */
  async memBegin(size: number, blocks: number, blocksize: number, offset: number) {
    /* XXX: Add check to ensure that STUB is not getting overwritten */
    if (this.IS_STUB) {
      const loadStart = offset;
      const loadEnd = offset + size;
      const chipRevision = this.chip.getChipRevision ? await this.chip.getChipRevision(this) : undefined;
      const stub = await getStubJsonByChipName(this.chip.CHIP_NAME, chipRevision);
      if (stub) {
        const areasToCheck = [
          [stub.bss_start || stub.data_start, stub.data_start + stub.decodedData.length],
          [stub.text_start, stub.text_start + stub.decodedText.length],
        ];
        for (const [stubStart, stubEnd] of areasToCheck) {
          if (loadStart < stubEnd && loadEnd > stubStart) {
            throw new ESPError(
              `Software loader is resident at 0x${stubStart.toString(16).padStart(8, "0")}-0x${stubEnd
                .toString(16)
                .padStart(8, "0")}.
            Can't load binary at overlapping address range 0x${loadStart.toString(16).padStart(8, "0")}-0x${loadEnd
                .toString(16)
                .padStart(8, "0")}.
            Either change binary loading address, or use the no-stub option to disable the software loader.`,
            );
          }
        }
      }
    }
    this.debug("mem_begin " + size + " " + blocks + " " + blocksize + " " + offset.toString(16));
    let pkt = this._appendArray(this._intToByteArray(size), this._intToByteArray(blocks));
    pkt = this._appendArray(pkt, this._intToByteArray(blocksize));
    pkt = this._appendArray(pkt, this._intToByteArray(offset));
    await this.checkCommand("enter RAM download mode", this.ESP_MEM_BEGIN, pkt);
  }

  /**
   * Get the checksum for given unsigned 8-bit array
   * @param {Uint8Array} data Unsigned 8-bit integer array
   * @param {number} state Initial checksum
   * @returns {number} - Array checksum
   */
  checksum(data: Uint8Array, state: number = this.ESP_CHECKSUM_MAGIC): number {
    for (let i = 0; i < data.length; i++) {
      state ^= data[i];
    }
    return state;
  }

  /**
   * Send a block of image to RAM
   * @param {Uint8Array} buffer Unsigned 8-bit array
   * @param {number} seq Sequence number
   */
  async memBlock(buffer: Uint8Array, seq: number) {
    let pkt = this._appendArray(this._intToByteArray(buffer.length), this._intToByteArray(seq));
    pkt = this._appendArray(pkt, this._intToByteArray(0));
    pkt = this._appendArray(pkt, this._intToByteArray(0));
    pkt = this._appendArray(pkt, buffer);
    const checksum = this.checksum(buffer);
    await this.checkCommand("write to target RAM", this.ESP_MEM_DATA, pkt, checksum);
  }

  /**
   * Leave RAM download mode and run application
   * @param {number} entrypoint - Entrypoint number
   */
  async memFinish(entrypoint: number) {
    const isEntry = entrypoint === 0 ? 1 : 0;
    const pkt = this._appendArray(this._intToByteArray(isEntry), this._intToByteArray(entrypoint));
    await this.checkCommand("leave RAM download mode", this.ESP_MEM_END, pkt, undefined, undefined, 200); // XXX: handle non-stub with diff timeout
  }

  /**
   * Configure SPI flash pins
   * @param {number} hspiArg -  Argument for SPI attachment
   */
  async flashSpiAttach(hspiArg: number) {
    const pkt = this._intToByteArray(hspiArg);
    await this.checkCommand("configure SPI flash pins", this.ESP_SPI_ATTACH, pkt);
  }

  /**
   * Scale timeouts which are size-specific.
   * @param {number} secondsPerMb Seconds per megabytes as number
   * @param {number} sizeBytes Size bytes number
   * @returns {number} - Scaled timeout for specified size.
   */
  timeoutPerMb(secondsPerMb: number, sizeBytes: number) {
    const result = secondsPerMb * (sizeBytes / 1000000);
    if (result < 3000) {
      return 3000;
    } else {
      return result;
    }
  }

  /**
   * Start downloading to Flash (performs an erase)
   * @param {number} size Size to erase
   * @param {number} offset Offset to erase
   * @returns {number} Number of blocks (of size self.FLASH_WRITE_SIZE) to write.
   */
  async flashBegin(size: number, offset: number) {
    const numBlocks = Math.floor((size + this.FLASH_WRITE_SIZE - 1) / this.FLASH_WRITE_SIZE);
    const eraseSize = this.chip.getEraseSize(offset, size);

    const d = new Date();
    const t1 = d.getTime();

    let timeout = 3000;
    if (this.IS_STUB == false) {
      timeout = this.timeoutPerMb(this.ERASE_REGION_TIMEOUT_PER_MB, size);
    }

    this.debug("flash begin " + eraseSize + " " + numBlocks + " " + this.FLASH_WRITE_SIZE + " " + offset + " " + size);
    let pkt = this._appendArray(this._intToByteArray(eraseSize), this._intToByteArray(numBlocks));
    pkt = this._appendArray(pkt, this._intToByteArray(this.FLASH_WRITE_SIZE));
    pkt = this._appendArray(pkt, this._intToByteArray(offset));
    if (this.IS_STUB == false) {
      pkt = this._appendArray(pkt, this._intToByteArray(0)); // XXX: Support encrypted
    }

    await this.checkCommand("enter Flash download mode", this.ESP_FLASH_BEGIN, pkt, undefined, undefined, timeout);

    const t2 = d.getTime();
    if (size != 0 && this.IS_STUB == false) {
      this.info("Took " + (t2 - t1) / 1000 + "." + ((t2 - t1) % 1000) + "s to erase flash block");
    }
    return numBlocks;
  }

  /**
   * Start downloading compressed data to Flash (performs an erase)
   * @param {number} size Write size
   * @param {number} compsize Compressed size
   * @param {number} offset Offset for write
   * @returns {number} Returns number of blocks (size self.FLASH_WRITE_SIZE) to write.
   */
  async flashDeflBegin(size: number, compsize: number, offset: number) {
    const numBlocks = Math.floor((compsize + this.FLASH_WRITE_SIZE - 1) / this.FLASH_WRITE_SIZE);
    const eraseBlocks = Math.floor((size + this.FLASH_WRITE_SIZE - 1) / this.FLASH_WRITE_SIZE);

    const d = new Date();
    const t1 = d.getTime();

    let writeSize, timeout;
    if (this.IS_STUB) {
      writeSize = size;
      timeout = this.DEFAULT_TIMEOUT;
    } else {
      writeSize = eraseBlocks * this.FLASH_WRITE_SIZE;
      timeout = this.timeoutPerMb(this.ERASE_REGION_TIMEOUT_PER_MB, writeSize);
    }
    this.info("Compressed " + size + " bytes to " + compsize + "...");

    let pkt = this._appendArray(this._intToByteArray(writeSize), this._intToByteArray(numBlocks));
    pkt = this._appendArray(pkt, this._intToByteArray(this.FLASH_WRITE_SIZE));
    pkt = this._appendArray(pkt, this._intToByteArray(offset));

    if (
      (this.chip.CHIP_NAME === "ESP32-S2" ||
        this.chip.CHIP_NAME === "ESP32-S3" ||
        this.chip.CHIP_NAME === "ESP32-C3" ||
        this.chip.CHIP_NAME === "ESP32-C2") &&
      this.IS_STUB === false
    ) {
      pkt = this._appendArray(pkt, this._intToByteArray(0));
    }
    await this.checkCommand(
      "enter compressed flash mode",
      this.ESP_FLASH_DEFL_BEGIN,
      pkt,
      undefined,
      undefined,
      timeout,
    );
    const t2 = d.getTime();
    if (size != 0 && this.IS_STUB === false) {
      this.info("Took " + (t2 - t1) / 1000 + "." + ((t2 - t1) % 1000) + "s to erase flash block");
    }
    return numBlocks;
  }

  /**
   * Write block to flash, retry up to WRITE_BLOCK_ATTEMPTS times on failure.
   * @param {Uint8Array} data Unsigned 8-bit array data.
   * @param {number} seq Sequence number
   * @param {number} timeout Timeout in milliseconds (ms)
   * @returns {Promise<void>} Promise that resolves when the block is written.
   */
  async flashBlock(data: Uint8Array, seq: number, timeout: number) {
    let pkt = this._appendArray(this._intToByteArray(data.length), this._intToByteArray(seq));
    pkt = this._appendArray(pkt, this._intToByteArray(0));
    pkt = this._appendArray(pkt, this._intToByteArray(0));
    pkt = this._appendArray(pkt, data);

    const checksum = this.checksum(data);

    for (let attemptsLeft = this.WRITE_BLOCK_ATTEMPTS - 1; attemptsLeft >= 0; attemptsLeft--) {
      try {
        await this.checkCommand(
          "write to target Flash after seq " + seq,
          this.ESP_FLASH_DATA,
          pkt,
          checksum,
          undefined,
          timeout,
        );
        return;
      } catch (e) {
        if (attemptsLeft === 0) {
          throw e;
        }
        this.debug(`Block ${seq} write failed (${e}), retrying with ${attemptsLeft} attempts left...`);
        await sleep(this.WRITE_BLOCK_RETRY_DELAY_MS);
      }
    }
  }

  /**
   * Write compressed block to flash, retry up to WRITE_BLOCK_ATTEMPTS times on failure.
   * @param {Uint8Array} data Unsigned int 8-bit array data to write
   * @param {number} seq Sequence number
   * @param {number} timeout Timeout in milliseconds (ms)
   */
  async flashDeflBlock(data: Uint8Array, seq: number, timeout: number) {
    let pkt = this._appendArray(this._intToByteArray(data.length), this._intToByteArray(seq));
    pkt = this._appendArray(pkt, this._intToByteArray(0));
    pkt = this._appendArray(pkt, this._intToByteArray(0));
    pkt = this._appendArray(pkt, data);

    const checksum = this.checksum(data);
    this.debug(
      `flash_defl_block ${Array.from(data.slice(0, 2))
        .map((b) => b.toString(16))
        .join(" ")}`,
    );

    for (let attemptsLeft = this.WRITE_BLOCK_ATTEMPTS - 1; attemptsLeft >= 0; attemptsLeft--) {
      try {
        await this.checkCommand(
          "write compressed data to flash after seq " + seq,
          this.ESP_FLASH_DEFL_DATA,
          pkt,
          checksum,
          undefined,
          timeout,
        );
        return;
      } catch (e) {
        if (attemptsLeft === 0) {
          throw e;
        }
        this.debug(`Compressed block ${seq} write failed (${e}), retrying with ${attemptsLeft} attempts left...`);
        await sleep(this.WRITE_BLOCK_RETRY_DELAY_MS);
      }
    }
  }

  /**
   * Leave flash mode and run/reboot
   * @param {boolean} reboot Reboot after leaving flash mode ?
   * @param {number} timeout Timeout in milliseconds (ms)
   * @returns {Promise<void>} Promise that resolves when the flash mode is left.
   */
  async flashFinish(reboot = false, timeout = this.DEFAULT_TIMEOUT) {
    const val = reboot ? 0 : 1;
    const pkt = this._intToByteArray(val);

    await this.checkCommand("leave Flash mode", this.ESP_FLASH_END, pkt, undefined, undefined, timeout);
  }

  /**
   * Leave compressed flash mode and run/reboot
   * @param {boolean} reboot Reboot after leaving flash mode ?
   * @param {number} timeout Timeout in milliseconds (ms)
   * @returns {Promise<void>} Promise that resolves when the compressed flash mode is left.
   */
  async flashDeflFinish(reboot = false, timeout = this.DEFAULT_TIMEOUT) {
    const val = reboot ? 0 : 1;
    const pkt = this._intToByteArray(val);

    await this.checkCommand("leave compressed flash mode", this.ESP_FLASH_DEFL_END, pkt, undefined, undefined, timeout);
  }

  /**
   * Run an arbitrary SPI flash command.
   *
   * This function uses the "USR_COMMAND" functionality in the ESP
   * SPI hardware, rather than the precanned commands supported by
   * hardware. So the value of spiflashCommand is an actual command
   * byte, sent over the wire.
   *
   * After writing command byte, writes 'data' to MOSI and then
   * reads back 'readBits' of reply on MISO. Result is a number.
   * @param {number} spiflashCommand Command to execute in SPI
   * @param {Uint8Array} data Data to send
   * @param {number} readBits Number of bits to read
   * @param {number} addr Address to use
   * @param {number} addrLen Length of address
   * @param {number} dummyLen length of dummy
   * @returns {number} Register SPI_W0_REG value
   */
  async runSpiflashCommand(
    spiflashCommand: number,
    data: Uint8Array,
    readBits: number,
    addr: number | null = null,
    addrLen = 0,
    dummyLen = 0,
  ) {
    // SPI_USR register flags
    const SPI_USR_COMMAND = 1 << 31;
    const SPI_USR_ADDR = 1 << 30;
    const SPI_USR_DUMMY = 1 << 29;
    const SPI_USR_MISO = 1 << 28;
    const SPI_USR_MOSI = 1 << 27;

    // SPI registers, base address differs ESP32* vs 8266
    const base = this.chip.SPI_REG_BASE;
    const SPI_CMD_REG = base + 0x00;
    const SPI_ADDR_REG = base + 0x04;
    const SPI_USR_REG = base + this.chip.SPI_USR_OFFS;
    const SPI_USR1_REG = base + this.chip.SPI_USR1_OFFS;
    const SPI_USR2_REG = base + this.chip.SPI_USR2_OFFS;
    const SPI_W0_REG = base + this.chip.SPI_W0_OFFS;

    const mosiDlenOffs = this.chip.SPI_MOSI_DLEN_OFFS;
    const misoDlenOffs = this.chip.SPI_MISO_DLEN_OFFS;
    let setDataLengths;
    // ESP8266 leaves these unset (esptool.py uses None) and encodes lengths in SPI_USR1.
    if (mosiDlenOffs != null && misoDlenOffs != null) {
      setDataLengths = async (mosiBits: number, misoBits: number) => {
        const SPI_MOSI_DLEN_REG = base + mosiDlenOffs;
        const SPI_MISO_DLEN_REG = base + misoDlenOffs;
        if (mosiBits > 0) {
          await this.writeReg(SPI_MOSI_DLEN_REG, mosiBits - 1);
        }
        if (misoBits > 0) {
          await this.writeReg(SPI_MISO_DLEN_REG, misoBits - 1);
        }
        let flags = 0;
        if (dummyLen > 0) {
          flags |= dummyLen - 1;
        }
        if (addrLen > 0) {
          flags |= (addrLen - 1) << SPI_USR_ADDR_LEN_SHIFT;
        }
        if (flags) {
          await this.writeReg(SPI_USR1_REG, flags);
        }
      };
    } else {
      setDataLengths = async (mosiBits: number, misoBits: number) => {
        const SPI_DATA_LEN_REG = SPI_USR1_REG;
        const SPI_MOSI_BITLEN_S = 17;
        const SPI_MISO_BITLEN_S = 8;
        const mosiMask = mosiBits === 0 ? 0 : mosiBits - 1;
        const misoMask = misoBits === 0 ? 0 : misoBits - 1;
        let flags = (misoMask << SPI_MISO_BITLEN_S) | (mosiMask << SPI_MOSI_BITLEN_S);
        if (dummyLen > 0) {
          flags |= dummyLen - 1;
        }
        if (addrLen > 0) {
          flags |= (addrLen - 1) << SPI_USR_ADDR_LEN_SHIFT;
        }
        await this.writeReg(SPI_DATA_LEN_REG, flags);
      };
    }

    const SPI_CMD_USR = 1 << 18;
    const SPI_USR2_COMMAND_LEN_SHIFT = 28;
    const SPI_USR_ADDR_LEN_SHIFT = 26;
    if (readBits > 32) {
      throw new ESPError("Reading more than 32 bits back from a SPI flash operation is unsupported");
    }
    if (data.length > 64) {
      throw new ESPError("Writing more than 64 bytes of data with one SPI command is unsupported");
    }

    const dataBits = data.length * 8;
    const oldSpiUsr = await this.readReg(SPI_USR_REG);
    const oldSpiUsr2 = await this.readReg(SPI_USR2_REG);
    let flags = SPI_USR_COMMAND;
    if (readBits > 0) {
      flags |= SPI_USR_MISO;
    }
    if (dataBits > 0) {
      flags |= SPI_USR_MOSI;
    }
    if (addrLen > 0) {
      flags |= SPI_USR_ADDR;
    }
    if (dummyLen > 0) {
      flags |= SPI_USR_DUMMY;
    }
    await setDataLengths(dataBits, readBits);
    await this.writeReg(SPI_USR_REG, flags);
    let val = (7 << SPI_USR2_COMMAND_LEN_SHIFT) | spiflashCommand;
    await this.writeReg(SPI_USR2_REG, val);
    if (addr && addrLen > 0) {
      if (this.SPI_ADDR_REG_MSB) {
        addr = addr << (32 - addrLen);
      }
      await this.writeReg(SPI_ADDR_REG, addr);
    }
    if (dataBits == 0) {
      await this.writeReg(SPI_W0_REG, 0);
    } else {
      data = padTo(data, 4, 0x00);
      const words = [];
      for (let i = 0; i < data.length; i += 4) {
        words.push((data[i] | (data[i + 1] << 8) | (data[i + 2] << 16) | (data[i + 3] << 24)) >>> 0);
      }
      let nextReg = SPI_W0_REG;
      for (const word of words) {
        await this.writeReg(nextReg, word);
        nextReg += 4;
      }
    }
    await this.writeReg(SPI_CMD_REG, SPI_CMD_USR);

    // wait done function
    let i;
    for (i = 0; i < 10; i++) {
      val = (await this.readReg(SPI_CMD_REG)) & SPI_CMD_USR;
      if (val == 0) {
        break;
      }
    }
    if (i === 10) {
      throw new ESPError("SPI command did not complete in time");
    }
    const status = await this.readReg(SPI_W0_REG);
    await this.writeReg(SPI_USR_REG, oldSpiUsr);
    await this.writeReg(SPI_USR2_REG, oldSpiUsr2);
    return status;
  }

  /**
   * Read flash id by executing the SPIFLASH_RDID flash command.
   * @returns {Promise<number>} Register SPI_W0_REG value
   */
  async readFlashId() {
    const SPIFLASH_RDID = 0x9f;
    const pkt = new Uint8Array(0);
    return await this.runSpiflashCommand(SPIFLASH_RDID, pkt, 24);
  }

  /**
   * Execute the erase flash command
   * @returns {Promise<number | Uint8Array>} Erase flash command result
   */
  async eraseFlash(): Promise<number | Uint8Array> {
    this.info("Erasing flash (this may take a while)...");
    let d = new Date();
    const t1 = d.getTime();
    const ret = await this.checkCommand(
      "erase flash",
      this.ESP_ERASE_FLASH,
      undefined,
      undefined,
      undefined,
      this.CHIP_ERASE_TIMEOUT,
    );
    d = new Date();
    const t2 = d.getTime();
    this.info("Chip erase completed successfully in " + (t2 - t1) / 1000 + "s");
    return ret;
  }

  /**
   * Convert a number or unsigned 8-bit array to hex string
   * @param {number | Uint8Array } buffer Data to convert to hex string.
   * @returns {string} A hex string
   */
  toHex(buffer: number | Uint8Array): string {
    return Array.prototype.map.call(buffer, (x) => ("00" + x.toString(16)).slice(-2)).join("");
  }

  /**
   * Calculate the MD5 checksum of flash contents.
   * The stub returns 16 raw digest bytes. The ROM returns 32 ASCII hex characters.
   * @param {number} addr Address number
   * @param {number} size Package size
   * @returns {string} Lowercase MD5 hex string
   */
  async flashMd5sum(addr: number, size: number): Promise<string> {
    const timeout = this.timeoutPerMb(this.MD5_TIMEOUT_PER_MB, size);
    let pkt = this._appendArray(this._intToByteArray(addr), this._intToByteArray(size));
    pkt = this._appendArray(pkt, this._intToByteArray(0));
    pkt = this._appendArray(pkt, this._intToByteArray(0));

    const RESP_DATA_LEN = 32;
    const RESP_DATA_LEN_STUB = 16;
    const RESP_DATA_LEN_TO_USE = this.IS_STUB ? RESP_DATA_LEN_STUB : RESP_DATA_LEN;
    const res = await this.checkCommand(
      "calculate md5sum",
      this.ESP_SPI_FLASH_MD5,
      pkt,
      undefined,
      RESP_DATA_LEN_TO_USE,
      timeout,
    );

    if (!(res instanceof Uint8Array)) {
      throw new ESPError("Expected MD5 digest bytes, got: " + res);
    }
    // Stub: 16 raw digest bytes. ROM: 32 ASCII hex characters.
    if (res.length === 16) {
      return this.toHex(res);
    }
    if (res.length === 32) {
      return String.fromCharCode(...res).toLowerCase();
    }
    throw new ESPError("Expected 16-byte or 32-byte MD5 digest, got " + res.length + " bytes");
  }

  /**
   * Read data from flash memory of the chip.
   * This function reads a specified amount of data from the flash memory starting at a given address.
   * It sends a read command to the chip and processes the response packets until the requested size is read.
   * The stub then sends a raw 16-byte MD5 SLIP frame. That digest is compared with the MD5 of the received bytes.
   * @param {number} addr - The starting address in flash memory to read from.
   * @param {number} size - The number of bytes to read from flash memory.
   * @param {FlashReadCallback} onPacketReceived - Optional callback function to handle each received packet.
   * @returns {Promise<Uint8Array>} A promise that resolves to the data read from flash memory as a Uint8Array.
   * @throws {ESPError} If the read fails, the length is wrong, or the MD5 digest does not match.
   */
  async readFlash(addr: number, size: number, onPacketReceived: FlashReadCallback = null) {
    // Four blocks in flight stay inside the 64 KiB Web Serial buffer, including SLIP escapes.
    // A larger window lets the stub burst faster than the browser can drain, and Chrome drops bytes.
    const blockSize = 0x1000;
    const maxInFlight = 4;
    let pkt = this._appendArray(this._intToByteArray(addr), this._intToByteArray(size));
    pkt = this._appendArray(pkt, this._intToByteArray(blockSize));
    pkt = this._appendArray(pkt, this._intToByteArray(maxInFlight));

    const res = await this.checkCommand("read flash", this.ESP_READ_FLASH, pkt);

    if (res != 0) {
      throw new ESPError("Failed to read memory: " + res);
    }

    let resp = new Uint8Array(0);
    while (resp.length < size) {
      const packet = await this.transport.read(this.FLASH_READ_TIMEOUT);

      if (!(packet instanceof Uint8Array)) {
        throw new ESPError("Failed to read memory: " + packet);
      }
      // A short frame is the tail of a read that is not a multiple of the block size.
      // A short frame before that means bytes were dropped. An empty frame is a spare SLIP end.
      if (packet.length > 0 && packet.length < blockSize && resp.length + packet.length < size) {
        throw new ESPError(
          `Corrupt data, expected 0x${blockSize.toString(16)} bytes but received 0x${packet.length.toString(
            16,
          )} bytes. Reset the chip before retrying.`,
        );
      }
      if (packet.length > 0) {
        resp = this._appendArray(resp, packet);
        await this.transport.write(this._intToByteArray(resp.length));

        if (onPacketReceived) {
          onPacketReceived(packet, resp.length, size);
        }
      }
    }

    if (resp.length > size) {
      throw new ESPError("Read more than expected.");
    }

    // The stub always finishes READ_FLASH with a raw 16-byte MD5 SLIP frame.
    // The final data packet is already ACKed above; do not ACK the digest.
    const digest = await this.transport.read(this.FLASH_READ_TIMEOUT);
    if (!(digest instanceof Uint8Array) || digest.length !== 16) {
      throw new ESPError("Expected 16-byte readFlash digest, got: " + digest);
    }
    const calculated = md5(resp);
    let digestMatches = true;
    for (let i = 0; i < digest.length; i++) {
      if (digest[i] !== calculated[i]) {
        digestMatches = false;
        break;
      }
    }
    const deviceHex = this.toHex(digest).toUpperCase();
    if (!digestMatches) {
      throw new ESPError(
        `Digest mismatch: expected ${deviceHex}, got ${this.toHex(calculated).toUpperCase()}.` +
          " Reset the chip before retrying.",
      );
    }
    this.debug("readFlash digest " + deviceHex);

    return resp;
  }

  /**
   * Upload the flasher ROM bootloader (flasher stub) to the chip.
   * @returns {ROM} The Chip ROM
   */
  async runStub(): Promise<ROM> {
    if (this.syncStubDetected) {
      this.info("Stub is already running. No upload is necessary.");
      this.IS_STUB = true;
      await this.applyUsbFlashWriteSize();
      return this.chip;
    }

    if (this.secureDownloadMode) {
      this.info("Stub flasher is not supported in Secure Download Mode, it has been disabled.");
      return this.chip;
    }

    const chipRevision = this.chip.getChipRevision ? await this.chip.getChipRevision(this) : undefined;
    const stubFlasher = await getStubJsonByChipName(this.chip.CHIP_NAME, chipRevision);
    if (stubFlasher === undefined) {
      this.info(`Stub flasher is not yet supported on ${this.chip.CHIP_NAME}, it has been disabled.`);
      return this.chip;
    }

    await this.applyUsbOtgRomBlock();

    this.info("Uploading stub...");
    const stub = [stubFlasher.decodedText, stubFlasher.decodedData];

    for (let i = 0; i < stub.length; i++) {
      if (stub[i]) {
        const offs = i === 0 ? stubFlasher.text_start : stubFlasher.data_start;
        const length = stub[i].length;
        const blocks = Math.floor((length + this.ESP_RAM_BLOCK - 1) / this.ESP_RAM_BLOCK);
        await this.memBegin(length, blocks, this.ESP_RAM_BLOCK, offs);
        for (let seq = 0; seq < blocks; seq++) {
          const fromOffs = seq * this.ESP_RAM_BLOCK;
          const toOffs = fromOffs + this.ESP_RAM_BLOCK;
          await this.memBlock(stub[i].slice(fromOffs, toOffs), seq);
        }
      }
    }

    this.info("Running stub...");
    await this.memFinish(stubFlasher.entry);

    const packetResult = await this.transport.read(this.DEFAULT_TIMEOUT);
    const packetStr = String.fromCharCode(...packetResult);

    if (packetStr !== "OHAI") {
      throw new ESPError(`Failed to start stub. Unexpected response ${packetStr}`);
    }

    this.info("Stub running...");
    this.IS_STUB = true;
    await this.applyUsbFlashWriteSize();
    return this.chip;
  }

  /**
   * Probe whether the chip still answers a register read.
   * Used after a baud-rate port reopen; sync() is unsuitable because the stub
   * answers SYNC once, not eight times like the ROM.
   * The chip-detect address can fall inside the flash map (ESP32-P4, ESP32-S31),
   * so a UART session prefers the UART date register when the chip defines one.
   * @param {number} attempts How many register reads to try.
   * @returns {Promise<boolean>} True when a read succeeds.
   */
  private async isResponsive(attempts = 2): Promise<boolean> {
    const probeAddr = !this.chip?.UART_DATE_REG_ADDR ? this.CHIP_DETECT_MAGIC_REG_ADDR : this.chip.UART_DATE_REG_ADDR;
    for (let i = 0; i < attempts; i++) {
      try {
        await this.readReg(probeAddr, 500);
        return true;
      } catch (error) {
        this.debug(`Responsiveness probe failed: ${error}`);
        this.transport.flushInput();
      }
    }
    return false;
  }

  /**
   * Change the chip baudrate.
   */
  async changeBaud() {
    if (this.secureDownloadMode) {
      this.info("Baud rate change is not supported in secure download mode. Keeping 115200 baud.");
      return;
    }
    // A custom USB PID falls through to a register read. That read must happen
    // before the chip is told to switch, so detect USB-OTG first and keep 115200.
    if (await this.usesUsbOtg()) {
      this.info("USB-OTG does not support changing the baud rate. Forcing 115200 baud.");
      this.baudrate = this.romBaudrate;
      return;
    }
    this.info("Changing baudrate to " + this.baudrate);
    const secondArg = this.IS_STUB ? this.romBaudrate : 0;
    const pkt = this._appendArray(this._intToByteArray(this.baudrate), this._intToByteArray(secondArg));
    await this.command(this.ESP_CHANGE_BAUDRATE, pkt);
    this.info("Chip acknowledged the baud-rate change.");
    await sleep(50);
    this.securityInfoCache = null;

    let portReopened = false;
    let baudChangeError: unknown;
    try {
      portReopened = await this.transport.changeBaudrate(this.baudrate, this.serialOptions);
    } catch (error) {
      baudChangeError = error;
      this.debug(`Host baud-rate change failed: ${error}`);
    }
    if (!baudChangeError) {
      await this.transport.drainInput();
      if (await this.isResponsive(2)) {
        this.info("Register read confirmed at " + this.baudrate + " baud.");
        return;
      }
    }

    if (baudChangeError) {
      this.info(`Unable to use ${this.baudrate} baud. Continuing at ${this.romBaudrate} baud.`);
    } else if (portReopened) {
      this.info(
        `No response at ${this.baudrate} baud after reopening the serial port. Reconnecting at ${this.romBaudrate} baud.`,
      );
    } else {
      this.info(`The board stopped responding after changing baud rate. Continuing at ${this.romBaudrate} baud.`);
    }
    await this.transport.disconnect();
    await sleep(50);
    this.baudrate = this.romBaudrate;
    this.IS_STUB = false;
    await this.connect("default_reset", 7, false);
    // The reset dropped whatever main() set up before the stub; redo it as main() does.
    if (typeof this.chip.postConnect != "undefined") {
      await this.chip.postConnect(this);
    }
    await this.runStub();
  }

  /**
   * Execute the main function of ESPLoader.
   * @param {string} mode Reset mode to use
   * @returns {string} chip ROM
   */
  async main(mode: Before = "default_reset") {
    await this.detectChip(mode);

    let chip: string;
    if (this.secureDownloadMode) {
      this.info(
        "WARNING: Connected chip is in Secure Download Mode. " +
          "Register reads (chip description, features, MAC) are not supported.",
      );
      chip = this.chip.CHIP_NAME;
      this.info("Chip is " + chip);
    } else {
      chip = await this.chip.getChipDescription(this);
      if (this.chip.getChipRevision) {
        const chipRevision = await this.chip.getChipRevision(this);
        this.info("Chip Revision: " + chipRevision);
      }
      this.info("Chip is " + chip);
      this.info("Features: " + (await this.chip.getChipFeatures(this)));
      this.info("Crystal is " + (await this.chip.getCrystalFreq(this)) + "MHz");
      this.info("MAC: " + (await this.chip.readMac(this)));
      await this.chip.readMac(this);

      if (typeof this.chip.postConnect != "undefined") {
        await this.chip.postConnect(this);
      }
    }

    await this.runStub();

    if (this.romBaudrate !== this.baudrate) {
      await this.changeBaud();
    }

    if (!this.secureDownloadMode) {
      // Check flash chip connection (SPI register ops are unsupported in SDM)
      try {
        const flashId = await this.readFlashId();
        this.info("Flash ID: " + flashId.toString(16));
        if (flashId === 0xffffff || flashId === 0x000000) {
          this.info(
            `WARNING: Failed to communicate with the flash chip,\nread/write operations will fail.\nTry checking the chip connections or removing\nany other hardware connected to IOs.`,
          );
        }
      } catch (error) {
        throw new ESPError("Unable to verify flash chip connection " + error);
      }
    }
    return chip;
  }

  /**
   * Get flash size bytes from flash size string.
   * @param {string} flashSize Flash Size string
   * @returns {number} Flash size bytes
   */
  flashSizeBytes(flashSize: FlashSizeValues) {
    let flashSizeB = -1;
    this.transport.trace(`Flash size string ${flashSize}`);
    if (flashSize.toString().indexOf("KB") !== -1) {
      flashSizeB = parseInt(flashSize.toString().slice(0, flashSize.toString().indexOf("KB"))) * 1024;
    } else if (flashSize.toString().indexOf("MB") !== -1) {
      flashSizeB = parseInt(flashSize.toString().slice(0, flashSize.toString().indexOf("MB"))) * 1024 * 1024;
    }
    this.transport.trace(`Flash size in bytes ${flashSizeB}`);
    return flashSizeB;
  }

  /**
   * Parse a given flash size string to a number
   * @param {string} flsz Flash size to request
   * @returns {number} Flash size number
   */
  parseFlashSizeArg(flsz: FlashSizeValues) {
    if (typeof this.chip.FLASH_SIZES[flsz] === "undefined") {
      throw new ESPError(
        "Flash size " + flsz + " is not supported by this chip type. Supported sizes: " + this.chip.FLASH_SIZES,
      );
    }
    return this.chip.FLASH_SIZES[flsz];
  }

  /**
   * Update the image flash parameters with given arguments.
   * @param {Uint8Array} image binary image as Uint8Array
   * @param {number} address flash address number
   * @param {FlashModeValues} flashMode Flash mode string
   * @param {FlashFreqValues} flashFreq Flash frequency string
   * @param {FlashSizeValues} flashSize Already-resolved flash size (`"keep"` or a concrete size such as `"8MB"`).
   * `"detect"` is not accepted here; resolve it in `writeFlash` first.
   * @returns {Uint8Array} modified image Uint8Array
   */
  async _updateImageFlashParams(
    image: Uint8Array,
    address: number,
    flashMode: FlashModeValues = "keep",
    flashFreq: FlashFreqValues = "keep",
    flashSize: FlashSizeValues = "keep",
  ): Promise<Uint8Array> {
    this.debug(`_update_image_flash_params ${flashSize} ${flashMode} ${flashFreq}`);
    if (image.length < 8) {
      return image;
    }
    if (address != this.chip.BOOTLOADER_FLASH_OFFSET) {
      return image;
    }
    if (flashSize === "keep" && flashMode === "keep" && flashFreq === "keep") {
      this.info("Not changing the image");
      return image;
    }

    const magic = image[0];
    let aFlashMode = image[2];
    const flashSizeFreq = image[3];
    if (magic !== this.ESP_IMAGE_MAGIC) {
      this.info(
        "Warning: Image file at 0x" +
          address.toString(16) +
          " doesn't look like an image file, so not changing any flash settings.",
      );
      return image;
    }

    // Verify this is a valid image (structure, checksum, and original SHA-256 digest if appended)
    let imageObject: BaseFirmwareImage;
    try {
      imageObject = await loadFirmwareImage(this.chip, image);
      if (imageObject instanceof ESP32FirmwareImage && !imageObject.hasValidDigest()) {
        throw new ESPError(
          "Original SHA-256 digest mismatch " +
            `(calculated ${imageObject.calcDigest ? this.toHex(imageObject.calcDigest) : "none"}, ` +
            `stored ${imageObject.storedDigest ? this.toHex(imageObject.storedDigest) : "none"})`,
        );
      }
    } catch (error) {
      if (!(error instanceof ESPError)) {
        throw error;
      }
      this.info(
        `Warning: Image file at 0x${address.toString(16)} is not a valid ${this.chip.CHIP_NAME} image ` +
          `(${error.message}), so not changing any flash settings.`,
      );
      return image;
    }

    const shaAppended = imageObject instanceof ESP32FirmwareImage && imageObject.appendDigest;

    if (flashMode !== "keep") {
      const flashModes: { [key: string]: number } = { qio: 0, qout: 1, dio: 2, dout: 3 };
      aFlashMode = flashModes[flashMode];
    }
    let aFlashFreq = flashSizeFreq & 0x0f;
    if (flashFreq !== "keep") {
      const encoded = this.chip.FLASH_FREQUENCY[flashFreq];
      if (encoded === undefined) {
        throw new ESPError(
          `Flash frequency ${flashFreq} is not supported by ${this.chip.CHIP_NAME}. ` +
            `Supported frequencies: ${Object.keys(this.chip.FLASH_FREQUENCY).join(", ")}`,
        );
      }
      aFlashFreq = encoded;
    }
    let aFlashSize = flashSizeFreq & 0xf0;
    if (flashSize !== "keep") {
      aFlashSize = this.parseFlashSizeArg(flashSize);
    }

    const targetFlashSizeFreq = aFlashFreq + aFlashSize;
    if (image[2] === aFlashMode && image[3] === targetFlashSizeFreq) {
      this.info("Flash params unchanged; not modifying image");
      return image;
    }

    const flashParams = (aFlashMode << 8) | targetFlashSizeFreq;
    this.info("Flash params set to " + flashParams.toString(16));

    // Create a copy of the image to modify
    const updatedImage = new Uint8Array(image);

    // Flash mode is stored as a single byte at offset 2
    if (image[2] !== aFlashMode) {
      updatedImage[2] = aFlashMode;
    }
    // Flash size and frequency are combined in a single byte at offset 3
    if (image[3] !== targetFlashSizeFreq) {
      updatedImage[3] = targetFlashSizeFreq;
    }

    // Recalculate SHA digest if needed
    if (shaAppended) {
      const shaDigestCalculated = new Uint8Array(
        await crypto.subtle.digest("SHA-256", updatedImage.subarray(0, imageObject.dataLength)),
      );
      if (
        shaDigestCalculated.length !== imageObject.SHA256_DIGEST_LEN ||
        imageObject.dataLength + imageObject.SHA256_DIGEST_LEN > updatedImage.length
      ) {
        throw new ESPError("SHA recalculation for binary failed");
      }
      updatedImage.set(shaDigestCalculated, imageObject.dataLength);
      this.info("SHA digest in image updated");
    }
    return updatedImage;
  }

  /**
   * True when SPI_FLASH_MD5 can confirm a write.
   * Secure Download Mode refuses the command. The ESP8266 ROM does not implement it;
   * the stub does. Matches esptool.py's secure-download guard and NotImplementedInROMError catch.
   * @returns {boolean} True when post-write MD5 verification should run.
   */
  private canVerifyWrittenFlashMd5(): boolean {
    if (this.secureDownloadMode) {
      return false;
    }
    if (!this.IS_STUB && this.chip.CHIP_NAME === "ESP8266") {
      return false;
    }
    return true;
  }

  /**
   * Write set of file images into given address based on given FlashOptions object.
   * When `options.flashSize` is `"detect"`, the flash ID is read before any file is written
   * (including images that are not at `BOOTLOADER_FLASH_OFFSET`) so the bounds check can
   * use a concrete size. Throws if the flash ID cannot be read or mapped.
   * Bootloader flash parameters are updated on unpadded image data prior to erasing or writing flash.
   * After each image is written, its MD5 is checked against the digest read from the chip.
   * Verification is skipped in Secure Download Mode and on ESP8266 ROM without the stub.
   * @param {FlashOptions} options FlashOptions to configure how and what to write into flash.
   */
  async writeFlash(options: FlashOptions) {
    this.debug("EspLoader program");

    for (let i = 0; i < options.fileArray.length; i++) {
      if (!(options.fileArray[i].data instanceof Uint8Array)) {
        throw new ESPError(`File ${i + 1} data must be a Uint8Array`);
      }
    }

    let resolvedFlashSize: FlashSizeValues = options.flashSize;
    if (options.flashSize === "detect") {
      this.info("Configuring flash size...");
      const detectedFlashSize = await this.detectFlashSize();
      if (!detectedFlashSize) {
        throw new ESPError(
          "Could not auto-detect Flash size. Set flash size explicitly or check the flash connection.",
        );
      }
      this.info("Detected flash size set to " + detectedFlashSize);
      resolvedFlashSize = detectedFlashSize as FlashSizeValues;
    }

    if (resolvedFlashSize !== "keep") {
      const flashEnd = this.flashSizeBytes(resolvedFlashSize);
      if (flashEnd < 0) {
        throw new ESPError(`Invalid flash size: ${resolvedFlashSize}`);
      }
      for (let i = 0; i < options.fileArray.length; i++) {
        if (options.fileArray[i].data.length + options.fileArray[i].address > flashEnd) {
          throw new ESPError(`File ${i + 1} doesn't fit in the available flash`);
        }
      }
    }

    // Update image flash parameters on unpadded data before erasing or writing flash
    const preparedImages: Array<Uint8Array | null> = [];
    for (let i = 0; i < options.fileArray.length; i++) {
      this.debug("Data Length " + options.fileArray[i].data.length);
      let rawImage = options.fileArray[i].data;
      this.debug("Image Length " + rawImage.length);
      if (rawImage.length === 0) {
        this.debug("Warning: File is empty");
        preparedImages.push(null);
        continue;
      }

      rawImage = await this._updateImageFlashParams(
        rawImage,
        options.fileArray[i].address,
        options.flashMode,
        options.flashFreq,
        resolvedFlashSize,
      );
      preparedImages.push(padTo(rawImage, 4));
    }

    if (this.IS_STUB === true && options.eraseAll === true) {
      await this.eraseFlash();
    }
    let image: Uint8Array, address: number;
    for (let i = 0; i < options.fileArray.length; i++) {
      const prepared = preparedImages[i];
      if (!prepared) {
        continue;
      }
      image = prepared;
      address = options.fileArray[i].address;
      const calcmd5 = options.calculateMD5Hash ? options.calculateMD5Hash(image) : this.toHex(md5(image));
      this.debug("Image MD5 " + calcmd5);
      const uncsize = image.length;
      let blocks: number;
      if (options.compress) {
        const compressedImage = deflate(image, { level: 9 });
        // deflate returns Uint8Array, use it directly
        image = compressedImage;
        blocks = await this.flashDeflBegin(uncsize, image.length, address);
      } else {
        blocks = await this.flashBegin(uncsize, address);
      }
      let seq = 0;
      let bytesSent = 0;
      // Progress is reported in uncompressed prepared-image bytes, not compressed
      // bytes, so written/total match the flash offsets being written.
      const totalBytes = uncsize;
      if (options.reportProgress) options.reportProgress(i, 0, totalBytes);

      let d = new Date();
      const t1 = d.getTime();

      let timeout = 5000;
      // Create a decompressor to keep track of the size of uncompressed data
      // to be written in each chunk.
      const inflate = new Inflate({ chunkSize: 1 });
      let totalLenUncompressed = 0;
      inflate.onData = function (chunk: Data): void {
        totalLenUncompressed += chunk.byteLength;
      };
      let imageOffset = 0;
      while (imageOffset < image.length) {
        this.debug("Write loop " + address + " " + seq + " " + blocks);
        this.info(
          "Writing at 0x" +
            (address + (options.compress ? totalLenUncompressed : bytesSent)).toString(16) +
            "... (" +
            Math.floor((100 * (seq + 1)) / blocks) +
            "%)",
        );
        const blockSize = Math.min(this.FLASH_WRITE_SIZE, image.length - imageOffset);
        const block = image.slice(imageOffset, imageOffset + blockSize);
        const isLastBlock = imageOffset + blockSize >= image.length;

        if (options.compress) {
          const lenUncompressedPrevious = totalLenUncompressed;
          inflate.push(block, isLastBlock);
          const blockUncompressed = totalLenUncompressed - lenUncompressedPrevious;
          let blockTimeout = 3000;
          if (this.timeoutPerMb(this.ERASE_WRITE_TIMEOUT_PER_MB, blockUncompressed) > 3000) {
            blockTimeout = this.timeoutPerMb(this.ERASE_WRITE_TIMEOUT_PER_MB, blockUncompressed);
          }
          if (this.IS_STUB === false) {
            // ROM code writes block to flash before ACKing
            timeout = blockTimeout;
          }
          await this.flashDeflBlock(block, seq, timeout);
          if (this.IS_STUB) {
            // Stub ACKs when block is received, then writes to flash while receiving the block after it
            timeout = blockTimeout;
          }
        } else {
          // Last block is padded to FLASH_WRITE_SIZE with 0xFF, matching esptool.py.
          let dataToSend = block;
          if (block.length < this.FLASH_WRITE_SIZE) {
            dataToSend = new Uint8Array(this.FLASH_WRITE_SIZE).fill(0xff);
            dataToSend.set(block);
          }
          let blockTimeout = 3000;
          if (this.timeoutPerMb(this.ERASE_WRITE_TIMEOUT_PER_MB, dataToSend.length) > 3000) {
            blockTimeout = this.timeoutPerMb(this.ERASE_WRITE_TIMEOUT_PER_MB, dataToSend.length);
          }
          if (this.IS_STUB === false) {
            timeout = blockTimeout;
          }
          await this.flashBlock(dataToSend, seq, timeout);
          if (this.IS_STUB) {
            timeout = blockTimeout;
          }
        }
        bytesSent += block.length;
        imageOffset += blockSize;
        seq++;
        if (options.reportProgress) {
          options.reportProgress(i, options.compress ? totalLenUncompressed : bytesSent, totalBytes);
        }
      }
      if (this.IS_STUB) {
        if (options.compress) {
          await this.flashDeflFinish(false, timeout);
        } else {
          await this.flashFinish(false, timeout);
        }
      }
      d = new Date();
      const t = d.getTime() - t1;
      if (options.compress) {
        this.info(
          "Wrote " +
            uncsize +
            " bytes (" +
            bytesSent +
            " compressed) at 0x" +
            address.toString(16) +
            " in " +
            t / 1000 +
            " seconds.",
        );
      } else {
        this.info("Wrote " + bytesSent + " bytes at 0x" + address.toString(16) + " in " + t / 1000 + " seconds.");
      }
      this.info("File  md5: " + calcmd5);
      if (!this.canVerifyWrittenFlashMd5()) {
        if (this.secureDownloadMode) {
          this.info("Cannot verify written data if encrypted or in secure download mode.");
        } else {
          this.debug("Skipping MD5 verification: SPI_FLASH_MD5 is not supported by the ESP8266 ROM.");
        }
      } else {
        const flashMd5 = await this.flashMd5sum(address, uncsize);
        this.info("Flash md5: " + flashMd5);
        if (flashMd5 !== calcmd5) {
          throw new ESPError("MD5 of file does not match data in flash!");
        }
        this.info("Hash of data verified.");
      }
    }
    this.info("Leaving...");
  }

  /**
   * Read SPI flash manufacturer and device id.
   */
  async flashId() {
    this.debug("flash_id");
    const flashid = await this.readFlashId();
    this.info("Manufacturer: " + (flashid & 0xff).toString(16));
    const flidLowbyte = (flashid >> 16) & 0xff;
    this.info("Device: " + ((flashid >> 8) & 0xff).toString(16) + flidLowbyte.toString(16));
    this.info("Detected flash size: " + this.DETECTED_FLASH_SIZES[flidLowbyte]);
  }

  /**
   * Detect attached flash size from the SPI flash ID.
   * @returns {Promise<string | undefined>} Detected size string, or undefined if the flash ID could not be read / mapped.
   */
  async detectFlashSize(): Promise<string | undefined> {
    this.debug("detectFlashSize");
    const flashid = await this.readFlashId();
    const sizeId = (flashid >> 16) & 0xff;
    const flashSizeStr = this.DETECTED_FLASH_SIZES[sizeId];
    if (!flashSizeStr) {
      this.info("Could not auto-detect Flash size");
      return undefined;
    }
    this.info("Auto-detected Flash size: " + flashSizeStr);
    return flashSizeStr;
  }

  /**
   * Soft reset the device chip. Soft reset with run user code is the closest.
   * @param {boolean} stayInBootloader Flag to indicate if to stay in bootloader
   */
  async softReset(stayInBootloader: boolean) {
    if (!this.IS_STUB) {
      if (stayInBootloader) {
        return; // ROM bootloader is already in bootloader!
      }
      // "run user code" is as close to a soft reset as we can do
      await this.flashBegin(0, 0);
      await this.flashFinish(false);
    } else if (this.chip.CHIP_NAME != "ESP8266") {
      throw new ESPError("Soft resetting is currently only supported on ESP8266");
    } else {
      if (stayInBootloader) {
        // soft resetting from the stub loader
        // will re-load the ROM bootloader
        await this.flashBegin(0, 0);
        await this.flashFinish(true);
      } else {
        // running user code from stub loader requires some hacks
        // in the stub loader
        await this.command(this.ESP_RUN_USER_CODE, undefined, undefined, false);
      }
    }
  }

  /**
   * Execute this function to execute after operation reset functions.
   * @param {After} mode After operation mode. Default is 'hard_reset'.
   * @param { boolean } usingUsbOtg For 'hard_reset'. When omitted, detected via usesUsbOtg()
   * @param {string} sequenceString For 'custom_reset' to specify the custom reset sequence string
   */
  async after(mode: After = "hard_reset", usingUsbOtg?: boolean, sequenceString?: string) {
    switch (mode) {
      case "hard_reset": {
        const usbOtg = usingUsbOtg ?? (await this.usesUsbOtg());
        if (
          usbOtg &&
          !this.secureDownloadMode &&
          this.chip.USB_OTG_SUPPORTED &&
          typeof this.chip.watchdogReset === "function"
        ) {
          await this.chip.watchdogReset(this);
          break;
        }
        if (this.resetConstructors.hardReset) {
          this.info("Hard resetting via RTS pin...");
          const hardReset = this.resetConstructors.hardReset(this.transport, usbOtg);
          await hardReset.reset();
        }
        break;
      }
      case "soft_reset":
        this.info("Soft resetting...");
        await this.softReset(false);
        break;
      case "no_reset_stub":
        this.info("Staying in flasher stub.");
        break;
      case "custom_reset":
        if (!sequenceString) {
          this.info("Custom reset sequence not provided, doing nothing.");
        }
        if (!this.resetConstructors.customReset) {
          this.info("Custom reset constructor not available, doing nothing.");
        }
        if (this.resetConstructors.customReset && sequenceString) {
          this.info("Custom resetting using sequence " + sequenceString);
          const customReset = this.resetConstructors.customReset(this.transport, sequenceString);
          await customReset.reset();
        }
        break;
      default:
        this.info("Staying in bootloader.");
        if (this.IS_STUB) {
          this.softReset(true);
        }
        break;
    }
  }
}
