import type { EspDevice } from "../wasm/bindings.js";
import { checkResult, session } from "../wasm/bindings.js";

export type ReadFlashOptions = {
  /**
   * Split the read so progress can be reported. Omit it to pass the whole
   * region in one call; esp-serial-flasher chunks internally.
   */
  chunkSize?: number;
  onProgress?: (percent: number, bytesRead: number, totalBytes: number) => void;
};

/**
 * Read flash memory into a Uint8Array.
 * @param esp
 * @param address
 * @param length
 * @param options
 */
export async function readFlash(
  esp: EspDevice,
  address: number,
  length: number,
  options: ReadFlashOptions = {},
): Promise<Uint8Array> {
  const { module, exports, scratch, loader } = session(esp);
  const chunkSize = options.chunkSize && options.chunkSize > 0 ? options.chunkSize : length;
  const out = new Uint8Array(length);
  const staging = scratch.payloadBuffer(Math.max(chunkSize, 1));
  let offset = 0;

  while (offset < length) {
    const n = Math.min(chunkSize, length - offset);
    checkResult(
      await exports.flashRead(loader, staging, address + offset, n),
      `readFlash @ 0x${(address + offset).toString(16)}`,
    );
    out.set(module.HEAPU8.subarray(staging, staging + n), offset);
    offset += n;
    if (options.onProgress && length > 0) {
      options.onProgress((offset / length) * 100, offset, length);
    }
  }

  return out;
}
