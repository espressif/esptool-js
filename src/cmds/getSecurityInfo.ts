import type { EspDevice, SecurityInfo } from "../wasm/bindings.js";
import { SECURITY_INFO_BYTES, checkResult, decodeSecurityInfo, session } from "../wasm/bindings.js";

/**
 * Read target security info (secure boot, flash encryption, etc.).
 * @param esp
 */
export async function getSecurityInfo(esp: EspDevice): Promise<SecurityInfo> {
  const { module, exports, scratch, loader } = session(esp);
  const ptr = scratch.payloadBuffer(SECURITY_INFO_BYTES);
  checkResult(await exports.getSecurityInfo(loader, ptr), "getSecurityInfo");
  return decodeSecurityInfo(module.HEAPU8.slice(ptr, ptr + SECURITY_INFO_BYTES));
}
