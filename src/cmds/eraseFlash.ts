import type { EspDevice } from "../wasm/bindings.js";
import { checkResult, session } from "../wasm/bindings.js";

/**
 * Erase the whole flash.
 * @param esp
 */
export async function eraseFlash(esp: EspDevice): Promise<void> {
  const { exports, loader } = session(esp);
  checkResult(await exports.flashErase(loader), "eraseFlash");
}

/**
 * Erase a flash region.
 * @param esp
 * @param offset
 * @param size
 */
export async function eraseRegion(esp: EspDevice, offset: number, size: number): Promise<void> {
  const { exports, loader } = session(esp);
  checkResult(await exports.flashEraseRegion(loader, offset, size), "eraseRegion");
}
