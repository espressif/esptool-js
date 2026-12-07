import type { EspDevice } from "../wasm/bindings.js";
import { checkResult, session } from "../wasm/bindings.js";

/** Maximum MEM_DATA block. Matches ESP_RAM_BLOCK in esp-serial-flasher. */
const RAM_BLOCK_SIZE = 0x1800;

export type LoadRamOptions = {
  address: number;
  data: Uint8Array;
  entrypoint: number;
  onProgress?: (percent: number, bytesWritten: number, totalBytes: number) => void;
};

/**
 * Load a binary into RAM and jump to entrypoint.
 * Mirrors esptool.cmds.load_ram.
 * @param esp
 * @param options
 */
export async function loadRam(esp: EspDevice, options: LoadRamOptions): Promise<void> {
  const { module, exports, scratch, loader } = session(esp);
  const { address, data, entrypoint } = options;
  const size = data.length;
  const blockSize = RAM_BLOCK_SIZE;
  const staging = scratch.payloadBuffer(Math.min(blockSize, Math.max(size, 1)));

  checkResult(await exports.memStart(loader, { offset: address, size, blockSize }), "loadRam start");

  for (let offset = 0; offset < size; offset += blockSize) {
    const currentBlockSize = Math.min(blockSize, size - offset);
    module.HEAPU8.set(data.subarray(offset, offset + currentBlockSize), staging);
    checkResult(await exports.memWrite(loader, staging, currentBlockSize), `loadRam @ +${offset}`);
    if (options.onProgress && size > 0) {
      const written = offset + currentBlockSize;
      options.onProgress((written / size) * 100, written, size);
    }
  }

  checkResult(await exports.memFinish(loader, entrypoint), "loadRam finish");
}
