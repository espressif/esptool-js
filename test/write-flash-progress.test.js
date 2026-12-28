import assert from "node:assert/strict";
import { test } from "node:test";
import { deflate } from "pako";
import { ESPLoader } from "../lib/index.js";
import { ESP8266ROM } from "../lib/targets/esp8266.js";

const FLASH_ADDRESS = 0x10000;

/**
 * Pad a length to the next 4-byte boundary, matching writeFlash().
 * @param {number} length Unpadded byte length.
 * @returns {number} Padded length.
 */
function paddedLength(length) {
  return length + ((4 - (length % 4)) % 4);
}

/**
 * Build an ESP8266 ROM loader whose flash I/O is stubbed so writeFlash()
 * can run without a serial port. MD5 verification is skipped on ESP8266 ROM.
 * @returns {ESPLoader} Loader ready for writeFlash().
 */
function makeWriteFlashLoader() {
  const loader = new ESPLoader({
    transport: { getInfo: () => "mock", trace: () => {} },
    baudrate: 115200,
    terminal: { clean: () => {}, writeLine: () => {}, write: () => {} },
  });
  loader.chip = new ESP8266ROM();
  loader.IS_STUB = false;
  loader.flashBegin = async (size) => Math.floor((size + loader.FLASH_WRITE_SIZE - 1) / loader.FLASH_WRITE_SIZE);
  loader.flashDeflBegin = async (_size, compsize) =>
    Math.floor((compsize + loader.FLASH_WRITE_SIZE - 1) / loader.FLASH_WRITE_SIZE);
  loader.flashBlock = async () => {};
  loader.flashDeflBlock = async () => {};
  loader.flashFinish = async () => {};
  loader.flashDeflFinish = async () => {};
  return loader;
}

/**
 * Flash one image and collect reportProgress callbacks.
 * @param {Uint8Array} data Image bytes.
 * @param {boolean} compress Whether to compress the transfer.
 * @returns {Promise<Array<{ fileIndex: number, written: number, total: number }>>} Progress reports.
 */
async function flashAndCollectProgress(data, compress) {
  const loader = makeWriteFlashLoader();
  const reports = [];
  await loader.writeFlash({
    fileArray: [{ data, address: FLASH_ADDRESS }],
    flashMode: "keep",
    flashFreq: "keep",
    flashSize: "keep",
    eraseAll: false,
    compress,
    reportProgress: (fileIndex, written, total) => {
      reports.push({ fileIndex, written, total });
    },
  });
  return reports;
}

test("writeFlash reports uncompressed prepared-image bytes when compression is enabled", async () => {
  const data = new Uint8Array(256).fill(0xaa);
  const compressedSize = deflate(data, { level: 9 }).length;
  assert.ok(compressedSize < data.length, "fixture must compress smaller than the prepared image");

  const reports = await flashAndCollectProgress(data, true);

  assert.deepEqual(reports[0], { fileIndex: 0, written: 0, total: data.length });
  assert.equal(reports.at(-1).written, data.length);
  assert.equal(reports.at(-1).total, data.length);
  assert.notEqual(reports.at(-1).total, compressedSize);
  for (const report of reports) {
    assert.equal(report.total, data.length);
    assert.ok(report.written <= report.total);
  }
});

test("writeFlash reports uncompressed prepared-image bytes when compression is disabled", async () => {
  const data = new Uint8Array(256).fill(0xaa);
  const reports = await flashAndCollectProgress(data, false);

  assert.deepEqual(reports[0], { fileIndex: 0, written: 0, total: data.length });
  assert.equal(reports.at(-1).written, data.length);
  assert.equal(reports.at(-1).total, data.length);
  for (const report of reports) {
    assert.equal(report.total, data.length);
    assert.ok(report.written <= report.total);
  }
});

test("writeFlash progress total uses the 4-byte padded image length", async () => {
  const data = new Uint8Array([0x11, 0x22, 0x33, 0x44, 0x55]);
  const preparedLength = paddedLength(data.length);
  assert.equal(preparedLength, 8);

  for (const compress of [true, false]) {
    const reports = await flashAndCollectProgress(data, compress);
    assert.deepEqual(reports[0], { fileIndex: 0, written: 0, total: preparedLength });
    assert.equal(reports.at(-1).written, preparedLength);
    assert.equal(reports.at(-1).total, preparedLength);
  }
});
