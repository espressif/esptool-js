import type { EspDevice } from "../wasm/bindings.js";
import { session } from "../wasm/bindings.js";
import { TargetChip } from "../wasm/bindings.js";

/**
 * Detected target chip.
 * @param esp
 */
export async function getTarget(esp: EspDevice): Promise<TargetChip> {
  const { exports, loader } = session(esp);
  return (await exports.getTarget(loader)) as TargetChip;
}
