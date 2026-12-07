import type { EspDevice } from "../wasm/bindings.js";
import { EspLoaderError, FlasherError, checkResult, session } from "../wasm/bindings.js";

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
 * Verify flash contents against a known 16-byte MD5 digest.
 * Mirrors esptool.cmds.verify_flash for a single region.
 * @param esp
 * @param address
 * @param size
 * @param md5
 */
export async function verifyFlash(esp: EspDevice, address: number, size: number, md5: Uint8Array): Promise<void> {
  if (md5.length !== 16) {
    throw new FlasherError(EspLoaderError.InvalidParam, "MD5 must be 16 raw bytes");
  }
  const { module, exports, scratch, loader } = session(esp);
  const encoded = md5DigestToHex(md5);
  const ptr = scratch.payloadBuffer(encoded.length);
  module.HEAPU8.set(encoded, ptr);
  checkResult(await exports.flashVerifyKnownMd5(loader, address, size, ptr), "verifyFlash");
}
