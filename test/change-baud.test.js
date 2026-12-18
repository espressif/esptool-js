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
    getVid: () => undefined,
    getPid: () => undefined,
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
 * @param {{ vid?: number, pid?: number }} [ids] USB ids reported by the port. Omitted ids are unknown.
 * @returns {{ loader: ESPLoader, calls: string[], addrs: number[], restoreFlags: boolean[] }} Loader and recorded calls.
 */
function makeLoaderThatProbes(chip, ids = {}) {
  const calls = [];
  const addrs = [];
  const restoreFlags = [];
  const transport = {
    getInfo: () => "fake",
    getVid: () => ids.vid,
    getPid: () => ids.pid,
    changeBaudrate: async (_baud, _options, restoreSignals = true) => {
      restoreFlags.push(restoreSignals);
      return true;
    },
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
  return { loader, calls, addrs, restoreFlags };
}

test("changeBaud probes the UART date register", async () => {
  const { loader, calls, addrs, restoreFlags } = makeLoaderThatProbes({ UART_DATE_REG_ADDR: 0x500ca08c });

  await loader.changeBaud();

  assert.deepEqual(addrs, [0x500ca08c]);
  assert.deepEqual(restoreFlags, [true]);
  assert.equal(loader.baudrate, 460800);
  assert.deepEqual(calls, ["drainInput"]);
});

test("changeBaud on USB-OTG keeps 115200 and does not reopen the port", async () => {
  const { loader, calls, addrs, restoreFlags } = makeLoaderThatProbes(
    { UART_DATE_REG_ADDR: 0x500ca08c, IMAGE_CHIP_ID: 18 },
    { vid: 0x303a, pid: 0x0012 },
  );
  let commandCalls = 0;
  loader.command = async () => {
    commandCalls += 1;
    return [0, new Uint8Array(0)];
  };

  await loader.changeBaud();

  assert.equal(commandCalls, 0);
  assert.deepEqual(restoreFlags, []);
  assert.deepEqual(addrs, []);
  assert.deepEqual(calls, []);
  assert.equal(loader.baudrate, 115200);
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
