import type { EspDevice } from "../wasm/bindings.js";
import { checkResult, session } from "../wasm/bindings.js";

/**
 * Read a 32-bit register.
 * @param esp
 * @param address
 */
export async function readRegister(esp: EspDevice, address: number): Promise<number> {
  const { module, exports, scratch, loader } = session(esp);
  checkResult(await exports.readRegister(loader, address, scratch.u32), "readRegister");
  return module.getValue(scratch.u32, "i32") >>> 0;
}

/**
 * Write a 32-bit register.
 * @param esp
 * @param address
 * @param value
 */
export async function writeRegister(esp: EspDevice, address: number, value: number): Promise<void> {
  const { exports, loader } = session(esp);
  checkResult(await exports.writeRegister(loader, address, value), "writeRegister");
}
