import assert from "node:assert/strict";
import { test } from "node:test";
import { ESPLoader, ESPError } from "../lib/index.js";
import { loadFirmwareImage } from "../lib/image/index.js";
import { ESP32FirmwareImage } from "../lib/image/esp32.js";
import { ESP32ROM } from "../lib/targets/esp32.js";
import { ESP32S3ROM } from "../lib/targets/esp32s3.js";
import { ESP8266ROM } from "../lib/targets/esp8266.js";
import { ESP_CHECKSUM_MAGIC, checksum } from "../lib/util.js";

function makeLoader(chip) {
  const logs = [];
  const loader = new ESPLoader({
    transport: { getInfo: () => "mock", trace: () => {} },
    baudrate: 115200,
    terminal: { clean: () => {}, writeLine: (line) => logs.push(line), write: (text) => logs.push(text) },
  });
  loader.chip = chip;
  return { loader, logs };
}

async function sha256(bytes) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}

async function buildEsp32Image({
  chipId = 0,
  flashMode = 0x02,
  flashSizeFreq = 0x20,
  appendDigest = true,
  segmentAddr = 0x3ffb0000,
  payload = new Uint8Array([0x11, 0x22, 0x33, 0x44, 0xaa, 0xbb, 0xcc, 0xdd]),
  trailingBytes = new Uint8Array(0),
} = {}) {
  const segStart = 8 + 16;
  const segEnd = segStart + 8 + payload.length;
  const checksumOffset = Math.floor(segEnd / 16) * 16 + 15;
  const dataLength = checksumOffset + 1;
  const digestLen = appendDigest ? 32 : 0;

  const image = new Uint8Array(dataLength + digestLen + trailingBytes.length);
  const view = new DataView(image.buffer);
  image.set([0xe9, 1, flashMode, flashSizeFreq], 0);
  view.setUint32(4, 0x40080000, true);
  image[8] = 0xee;
  image[8 + 4] = chipId;
  image[8 + 15] = appendDigest ? 0x01 : 0x00;
  view.setUint32(segStart, segmentAddr, true);
  view.setUint32(segStart + 4, payload.length, true);
  image.set(payload, segStart + 8);
  image[checksumOffset] = checksum(payload, ESP_CHECKSUM_MAGIC);

  if (appendDigest) image.set(await sha256(image.subarray(0, dataLength)), dataLength);
  if (trailingBytes.length > 0) image.set(trailingBytes, dataLength + digestLen);
  return { image, checksumOffset, dataLength };
}

test("_updateImageFlashParams updates header and SHA-256 on ESP32 and ESP32-S3, preserving trailing bytes and subarray byteOffset", async () => {
  const trailing = new Uint8Array([0xde, 0xad, 0xbe, 0xef]);
  for (const chip of [new ESP32ROM(), new ESP32S3ROM()]) {
    const { loader, logs } = makeLoader(chip);
    const { image, checksumOffset, dataLength } = await buildEsp32Image({
      chipId: chip.IMAGE_CHIP_ID,
      trailingBytes: trailing,
    });
    const backing = new Uint8Array(17 + image.length + 5).fill(0xff);
    backing.set(image, 17);

    const updated = await loader._updateImageFlashParams(
      backing.subarray(17, 17 + image.length),
      chip.BOOTLOADER_FLASH_OFFSET,
      "qio",
      "80m",
      "8MB",
    );

    assert.equal(updated.length, image.length);
    assert.equal(updated[2], 0x00);
    assert.equal(updated[3], 0x3f);
    assert.equal(updated[checksumOffset], image[checksumOffset]);
    assert.deepEqual(updated.subarray(dataLength, dataLength + 32), await sha256(updated.subarray(0, dataLength)));
    assert.deepEqual(updated.subarray(dataLength + 32), trailing);
    assert.ok(logs.includes("SHA digest in image updated"));

    const reloaded = await loadFirmwareImage(chip, updated);
    assert.ok(reloaded instanceof ESP32FirmwareImage && reloaded.hasValidDigest());
  }
});

test("_updateImageFlashParams handles 16-byte alignment boundaries around checksum", async () => {
  const chip = new ESP32ROM();
  const cases = [
    { name: "segEnd % 16 === 0", segmentAddr: 0x3ffb0000, payloadLen: 16, expectedChecksumOffset: 63, expectedDataLength: 64 },
    { name: "segEnd % 16 === 15", segmentAddr: 0x00000000, payloadLen: 15, expectedChecksumOffset: 47, expectedDataLength: 48 },
    { name: "segEnd % 16 === 4", segmentAddr: 0x3ffb0000, payloadLen: 4, expectedChecksumOffset: 47, expectedDataLength: 48 },
  ];

  for (const c of cases) {
    const { loader } = makeLoader(chip);
    const payload = new Uint8Array(c.payloadLen).map((_, idx) => (idx + 1) & 0xff);
    const { image, checksumOffset, dataLength } = await buildEsp32Image({
      chipId: chip.IMAGE_CHIP_ID,
      segmentAddr: c.segmentAddr,
      payload,
    });
    assert.equal(checksumOffset, c.expectedChecksumOffset, c.name);
    assert.equal(dataLength, c.expectedDataLength, c.name);

    const updated = await loader._updateImageFlashParams(image, chip.BOOTLOADER_FLASH_OFFSET, "qout", "40m", "4MB");
    assert.equal(updated[checksumOffset], image[checksumOffset], c.name);
    assert.deepEqual(updated.subarray(dataLength, dataLength + 32), await sha256(updated.subarray(0, dataLength)), c.name);

    const reloaded = await loadFirmwareImage(chip, updated);
    assert.ok(reloaded instanceof ESP32FirmwareImage);
    assert.equal(reloaded.dataLength, c.expectedDataLength, c.name);
  }
});

test("_updateImageFlashParams skips SHA-256 when append_digest is 0, params match, or address is not bootloader", async () => {
  const chip = new ESP32ROM();
  const { image: noDigest, checksumOffset } = await buildEsp32Image({ chipId: chip.IMAGE_CHIP_ID, appendDigest: false });
  const { loader: l1, logs: logs1 } = makeLoader(chip);
  const updatedNoDigest = await l1._updateImageFlashParams(noDigest, chip.BOOTLOADER_FLASH_OFFSET, "qio", "80m", "8MB");
  assert.equal(updatedNoDigest[2], 0x00);
  assert.equal(updatedNoDigest[3], 0x3f);
  assert.equal(updatedNoDigest[checksumOffset], noDigest[checksumOffset]);
  assert.ok(!logs1.includes("SHA digest in image updated"));

  const { image } = await buildEsp32Image({ chipId: chip.IMAGE_CHIP_ID });
  const { loader: l2, logs: logs2 } = makeLoader(chip);
  assert.equal(await l2._updateImageFlashParams(image, chip.BOOTLOADER_FLASH_OFFSET, "dio", "40m", "4MB"), image);
  assert.ok(logs2.includes("Flash params unchanged; not modifying image"));

  const { loader: l3 } = makeLoader(chip);
  assert.equal(await l3._updateImageFlashParams(image, 0x10000, "qio", "80m", "8MB"), image);
});

test("_updateImageFlashParams warns and leaves invalid images untouched", async () => {
  const chip = new ESP32ROM();
  const { image, checksumOffset, dataLength } = await buildEsp32Image({ chipId: chip.IMAGE_CHIP_ID });
  const flip = (idx) => {
    const copy = new Uint8Array(image);
    copy[idx] ^= 0xff;
    return copy;
  };
  const cases = [
    { input: image.slice(0, dataLength + 10), args: ["qio", "80m", "8MB"], reason: "Truncated firmware image" },
    { input: image.slice(0, image.length - 2), args: ["qio", "80m", "8MB"], reason: "Truncated firmware image" },
    { input: flip(dataLength), args: ["qio", "80m", "8MB"], reason: "Original SHA-256 digest mismatch" },
    { input: flip(dataLength), args: ["dio", "40m", "4MB"], reason: "Original SHA-256 digest mismatch" },
    { input: flip(checksumOffset), args: ["qio", "80m", "8MB"], reason: "Checksum failed" },
  ];

  for (const c of cases) {
    const { loader, logs } = makeLoader(chip);
    const result = await loader._updateImageFlashParams(c.input, chip.BOOTLOADER_FLASH_OFFSET, ...c.args);
    assert.equal(result, c.input);
    assert.equal(result[2], 0x02);
    assert.equal(result[3], 0x20);
    assert.ok(logs.some((line) => line.includes("Warning:") && line.includes(c.reason)), c.reason);
    assert.ok(!logs.includes("SHA digest in image updated"));
  }
});

test("_updateImageFlashParams updates ESP8266 V1 header and warns on bad checksum", async () => {
  const chip = new ESP8266ROM();
  const payload = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
  const image = new Uint8Array(32);
  const view = new DataView(image.buffer);
  image.set([0xe9, 1, 0x02, 0x00], 0);
  view.setUint32(4, 0x40100004, true);
  view.setUint32(8, 0x3ffe8000, true);
  view.setUint32(12, payload.length, true);
  image.set(payload, 16);
  image[31] = checksum(payload, ESP_CHECKSUM_MAGIC);

  const { loader, logs } = makeLoader(chip);
  const updated = await loader._updateImageFlashParams(image, chip.BOOTLOADER_FLASH_OFFSET, "qio", "80m", "4MB");
  assert.equal(updated[2], 0x00);
  assert.equal(updated[3], 0x4f);
  assert.equal(updated[31], image[31]);
  assert.ok(!logs.includes("SHA digest in image updated"));

  const corrupted = new Uint8Array(image);
  corrupted[31] ^= 0x01;
  const { loader: l2, logs: logs2 } = makeLoader(chip);
  assert.equal(await l2._updateImageFlashParams(corrupted, chip.BOOTLOADER_FLASH_OFFSET, "qio", "80m", "4MB"), corrupted);
  assert.ok(logs2.some((line) => line.includes("Warning:") && line.includes("Checksum failed")));
});

test("writeFlash runs _updateImageFlashParams before 4-byte padding and aborts on invalid flashFreq before erase", async () => {
  const chip = new ESP32ROM();
  const { loader, logs } = makeLoader(chip);
  const counts = { erase: 0, flashBegin: 0 };
  const chunks = [];
  loader.IS_STUB = true;
  loader.secureDownloadMode = true;
  loader.eraseFlash = async () => { counts.erase += 1; };
  loader.flashBegin = async () => { counts.flashBegin += 1; return 1; };
  loader.flashBlock = async (block) => { chunks.push(new Uint8Array(block)); };
  loader.flashFinish = async () => {};

  const { image } = await buildEsp32Image({ chipId: chip.IMAGE_CHIP_ID });
  const truncatedBy2 = image.slice(0, image.length - 2);
  await loader.writeFlash({
    fileArray: [{ address: chip.BOOTLOADER_FLASH_OFFSET, data: truncatedBy2 }],
    flashMode: "qio", flashFreq: "80m", flashSize: "8MB", eraseAll: true, compress: false,
  });
  assert.ok(logs.some((line) => line.includes("Warning:") && line.includes("Truncated firmware image")));
  assert.ok(!logs.includes("SHA digest in image updated"));
  assert.deepEqual(chunks[0].subarray(0, truncatedBy2.length), truncatedBy2);
  assert.deepEqual(chunks[0].subarray(truncatedBy2.length, image.length), new Uint8Array([0xff, 0xff]));

  counts.erase = 0;
  counts.flashBegin = 0;
  await assert.rejects(
    loader.writeFlash({
      fileArray: [{ address: chip.BOOTLOADER_FLASH_OFFSET, data: image }],
      flashMode: "qio", flashFreq: "60m", flashSize: "8MB", eraseAll: true, compress: false,
    }),
    (err) => err instanceof ESPError && err.message.includes("Flash frequency 60m is not supported"),
  );
  assert.equal(counts.erase, 0);
  assert.equal(counts.flashBegin, 0);
});

test("loadFirmwareImage rejects short buffers with ESPError and _updateImageFlashParams rethrows non-ESPError", async () => {
  const chip = new ESP32ROM();
  await assert.rejects(
    loadFirmwareImage(chip, new Uint8Array([0xe9, 0x01, 0x02])),
    (err) => err instanceof ESPError && err.message.includes("Truncated firmware image reading common header"),
  );

  const { loader, logs } = makeLoader(chip);
  const { image } = await buildEsp32Image({ chipId: chip.IMAGE_CHIP_ID });
  const originalDigest = crypto.subtle.digest;
  crypto.subtle.digest = async () => { throw new TypeError("crypto unavailable"); };
  try {
    await assert.rejects(
      loader._updateImageFlashParams(image, chip.BOOTLOADER_FLASH_OFFSET, "qio", "80m", "8MB"),
      (err) => err instanceof TypeError && err.message === "crypto unavailable",
    );
    assert.ok(!logs.some((line) => line.includes("not a valid")));
  } finally {
    crypto.subtle.digest = originalDigest;
  }
});
