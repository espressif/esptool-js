import type { EspDevice } from "../wasm/bindings.js";
import { checkResult, session } from "../wasm/bindings.js";

/**
 * Detect SPI flash size in bytes.
 * Device must already be connected (connectEsp).
 * @param esp
 */
export async function detectFlashSize(esp: EspDevice): Promise<number> {
  const { module, exports, scratch, loader } = session(esp);
  checkResult(await exports.flashDetectSize(loader, scratch.u32), "detectFlashSize");
  return module.getValue(scratch.u32, "i32") >>> 0;
}
