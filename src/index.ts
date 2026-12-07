/**
 * Public API.
 *
 * Domain operations and the types their signatures mention. The WASM module,
 * scratch allocator and raw cwrap surface stay internal.
 */

export { Transport, RxSink, SerialOptions, SerialSignals } from "./transport.js";
export type { FlasherPort } from "./transport.js";
export { WebUSBSerialPort } from "./webusb.js";

export { connectEsp, disconnectEsp, ConnectEspOptions } from "./cmds/connect.js";
export { detectFlashSize } from "./cmds/detectFlashSize.js";
export { writeFlash, WriteFlashOptions, FlashImage } from "./cmds/writeFlash.js";
export { parseIntelHex } from "./image/intelHex.js";
export type { IntelHexSegment } from "./image/intelHex.js";
export { eraseFlash, eraseRegion } from "./cmds/eraseFlash.js";
export { readFlash, ReadFlashOptions } from "./cmds/readFlash.js";
export { readMac } from "./cmds/readMac.js";
export { getTarget } from "./cmds/getTarget.js";
export { getSecurityInfo } from "./cmds/getSecurityInfo.js";
export { getChipInfo, formatChipInfo, ChipInfo } from "./cmds/getChipInfo.js";
export { readRegister, writeRegister } from "./cmds/registers.js";
export { loadRam, LoadRamOptions } from "./cmds/loadRam.js";
export { resetChip } from "./cmds/resetChip.js";
export { verifyFlash } from "./cmds/verifyFlash.js";
export { md5 } from "./md5.js";
export {
  EspDevice,
  EspConnectionMode,
  FlasherError,
  EspLoaderError,
  TargetChip,
  SecurityInfo,
  LogFn,
} from "./wasm/bindings.js";
