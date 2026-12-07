import type { EspDevice } from "../wasm/bindings.js";
import { checkResult, session } from "../wasm/bindings.js";
import { md5 } from "../md5.js";

/** esp_loader_flash_verify_known_md5 compares MD5_SIZE_ROM (32) lowercase hex chars. */
export const MD5_HEX_LENGTH = 32;

/**
 * Encode a 16-byte MD5 digest as 32 lowercase ASCII hex bytes.
 * @param md5
 */
export function md5DigestToHex(md5: Uint8Array): Uint8Array {
  const hex = new Uint8Array(MD5_HEX_LENGTH);
  for (let i = 0; i < 16; i++) {
    const byte = md5[i];
    hex[i * 2] = hexDigit(byte >> 4);
    hex[i * 2 + 1] = hexDigit(byte & 0x0f);
  }
  return hex;
}

function hexDigit(nibble: number): number {
  return nibble < 10 ? 0x30 + nibble : 0x57 + nibble;
}

/**
 * Verify flash contents against the image.
 * The digest is `md5Digest` when that is 16 bytes, otherwise `md5(image)`.
 * @param esp
 * @param address
 * @param image Bytes that should be at `address`. The region length is `image.length`.
 * @param md5Digest Optional 16-byte digest. When omitted, the image is hashed with `md5`.
 */
export async function verifyFlash(
  esp: EspDevice,
  address: number,
  image: Uint8Array,
  md5Digest?: Uint8Array,
): Promise<void> {
  const digest = md5Digest?.length === 16 ? md5Digest : md5(image);
  const { module, exports, scratch, loader } = session(esp);
  const encoded = md5DigestToHex(digest);
  const ptr = scratch.payloadBuffer(encoded.length);
  module.HEAPU8.set(encoded, ptr);
  checkResult(await exports.flashVerifyKnownMd5(loader, address, image.length, ptr), "verifyFlash");
}
