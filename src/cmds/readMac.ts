import type { EspDevice } from "../wasm/bindings.js";
import { checkResult, session } from "../wasm/bindings.js";

/**
 * Read the 6-byte MAC via esp_loader_read_mac.
 * ESP8266 is rejected by the library; use the chip eFuse reader for that target.
 * @param esp
 */
export async function readMac(esp: EspDevice): Promise<Uint8Array> {
  const { module, exports, scratch, loader } = session(esp);
  const ptr = scratch.payloadBuffer(6);
  checkResult(await exports.readMac(loader, ptr), "readMac");
  return module.HEAPU8.slice(ptr, ptr + 6);
}
