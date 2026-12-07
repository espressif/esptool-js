import { deflate } from "pako";
import type { EspDevice } from "../wasm/bindings.js";
import { checkResult, session } from "../wasm/bindings.js";

/** Largest block the flasher stub accepts (16 KiB). */
const STUB_BLOCK_SIZE = 0x4000;

/** Largest block a ROM loader accepts (1 KiB). */
const ROM_BLOCK_SIZE = 0x400;

export type FlashImage = {
  address: number;
  data: Uint8Array;
};

export type WriteFlashOptions = {
  /** Compress with deflate and use the stub compressed flash path. */
  compress?: boolean;
  /** Skip MD5 verify on finish. Uncompressed path only; the deflate path does not hash. */
  skipVerify?: boolean;
  /**
   * `bytesWritten` / `totalBytes` count wire bytes. On the compressed path that
   * is the deflate payload, not the original image size.
   */
  onProgress?: (percent: number, bytesWritten: number, totalBytes: number) => void;
};

/**
 * Block size follows the connection. A caller-chosen default sent stub-sized
 * blocks over a ROM link.
 * @param esp
 */
function blockSizeFor(esp: EspDevice): number {
  return esp.connectionMode === "stub" ? STUB_BLOCK_SIZE : ROM_BLOCK_SIZE;
}

function padTo4(data: Uint8Array): Uint8Array {
  const remainder = data.length % 4;
  if (remainder === 0) {
    return data;
  }
  const padded = new Uint8Array(data.length + (4 - remainder)).fill(0xff);
  padded.set(data);
  return padded;
}

/**
 * Write one or more binary images to flash.
 * Mirrors esptool.cmds.write_flash (uncompressed or compressed).
 * @param esp
 * @param addrData
 * @param options
 */
export async function writeFlash(
  esp: EspDevice,
  addrData: FlashImage[],
  options: WriteFlashOptions = {},
): Promise<void> {
  const { module, exports, scratch, loader } = session(esp);
  const compress = options.compress ?? false;
  const skipVerify = options.skipVerify ?? false;
  const blockSize = blockSizeFor(esp);

  const prepared = addrData.map(({ address, data }) => {
    const image = padTo4(data);
    const payload = compress ? deflate(image) : image;
    return { address, image, payload };
  });
  const totalBytes = prepared.reduce((sum, image) => sum + image.payload.length, 0);
  const staging = scratch.payloadBuffer(blockSize);
  let bytesWrittenTotal = 0;

  for (const image of prepared) {
    const { address, payload } = image;
    const where = `0x${address.toString(16)}`;

    if (compress) {
      checkResult(
        await exports.flashDeflateStart(loader, {
          offset: address,
          imageSize: image.image.length,
          compressedSize: payload.length,
          blockSize,
        }),
        `writeFlash deflate start @ ${where}`,
      );
    } else {
      checkResult(
        await exports.flashStart(loader, {
          offset: address,
          imageSize: image.image.length,
          blockSize,
          skipVerify,
        }),
        `writeFlash start @ ${where}`,
      );
    }

    const write = compress ? exports.flashDeflateWrite : exports.flashWrite;
    for (let offset = 0; offset < payload.length; offset += blockSize) {
      const currentBlockSize = Math.min(blockSize, payload.length - offset);
      module.HEAPU8.set(payload.subarray(offset, offset + currentBlockSize), staging);
      checkResult(await write(loader, staging, currentBlockSize), `writeFlash block @ ${where}+${offset}`);
      bytesWrittenTotal += currentBlockSize;
      if (options.onProgress && totalBytes > 0) {
        options.onProgress((bytesWrittenTotal / totalBytes) * 100, bytesWrittenTotal, totalBytes);
      }
    }

    if (compress) {
      checkResult(await exports.flashDeflateFinish(loader), `writeFlash deflate finish @ ${where}`);
    } else {
      checkResult(await exports.flashFinish(loader), `writeFlash finish @ ${where}`);
    }
  }
}
