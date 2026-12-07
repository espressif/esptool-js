import assert from "node:assert/strict";
import { test } from "node:test";
import { ESPLoader } from "../lib/index.js";

/**
 * Build an ESPLoader whose transport reopens the port and whose chip then
 * stops answering, so changeBaud() takes its reconnect path. The I/O methods
 * are replaced with stubs that only record the call order.
 * @returns {{ loader: ESPLoader, calls: string[] }} Loader and recorded calls.
 */
function makeLoaderThatLosesTheBoard() {
  const calls = [];
  const transport = {
    getInfo: () => "fake",
    changeBaudrate: async () => true, // the port was reopened
    drainInput: async () => {},
    flushInput: () => {},
    disconnect: async () => calls.push("disconnect"),
  };
  const loader = new ESPLoader({ transport, baudrate: 460800 });
  loader.IS_STUB = true;
  loader.chip = { postConnect: async () => calls.push("postConnect") };
  loader.command = async () => [0, new Uint8Array(0)];
  loader.isResponsive = async () => false; // the board reset during the reopen
  loader.connect = async () => calls.push("connect");
  loader.runStub = async () => calls.push("runStub");
  return { loader, calls };
}

test("changeBaud reconnect runs chip.postConnect before reloading the stub", async () => {
  const { loader, calls } = makeLoaderThatLosesTheBoard();

  await loader.changeBaud();

  assert.deepEqual(calls, ["disconnect", "connect", "postConnect", "runStub"]);
  assert.equal(loader.baudrate, loader.romBaudrate);
});

test("changeBaud reconnect works for chips without postConnect", async () => {
  const { loader, calls } = makeLoaderThatLosesTheBoard();
  loader.chip = {};

  await loader.changeBaud();

  assert.deepEqual(calls, ["disconnect", "connect", "runStub"]);
});

/**
 * Build a loader whose register reads are recorded. The host baud change succeeds.
 * @param {object} chip Chip description, including UART_DATE_REG_ADDR.
 * @returns {{ loader: ESPLoader, calls: string[], addrs: number[] }} Loader, side effects, and probed addresses.
 */
function makeLoaderThatProbes(chip) {
  const calls = [];
  const addrs = [];
  const transport = {
    getInfo: () => "fake",
    changeBaudrate: async () => true,
    drainInput: async () => calls.push("drainInput"),
    flushInput: () => calls.push("flushInput"),
    disconnect: async () => calls.push("disconnect"),
  };
  const loader = new ESPLoader({ transport, baudrate: 460800 });
  loader.IS_STUB = true;
  loader.chip = chip;
  loader.command = async () => [0, new Uint8Array(0)];
  loader.readReg = async (addr) => {
    addrs.push(addr);
    return 1;
  };
  loader.connect = async () => calls.push("connect");
  loader.runStub = async () => calls.push("runStub");
  return { loader, calls, addrs };
}

test("changeBaud probes the UART date register", async () => {
  const { loader, calls, addrs } = makeLoaderThatProbes({ UART_DATE_REG_ADDR: 0x500ca08c });

  await loader.changeBaud();

  assert.deepEqual(addrs, [0x500ca08c]);
  assert.equal(loader.baudrate, 460800);
  assert.deepEqual(calls, ["drainInput"]);
});

test("changeBaud probes the magic register when the UART date address is 0", async () => {
  const { loader, addrs } = makeLoaderThatProbes({ UART_DATE_REG_ADDR: 0 });

  await loader.changeBaud();

  assert.deepEqual(addrs, [loader.CHIP_DETECT_MAGIC_REG_ADDR]);
});

test("changeBaud does not probe when the host baud change throws", async () => {
  const { loader, calls, addrs } = makeLoaderThatProbes({ UART_DATE_REG_ADDR: 0x500ca08c });
  loader.transport.changeBaudrate = async () => {
    throw new Error("port failed");
  };

  await loader.changeBaud();

  assert.deepEqual(addrs, []);
  assert.ok(!calls.includes("drainInput"));
  assert.deepEqual(calls, ["disconnect", "connect", "runStub"]);
});
