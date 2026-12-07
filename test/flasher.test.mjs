import assert from "node:assert/strict";
import test from "node:test";

import { connectEsp } from "../lib/cmds/connect.js";
import { md5DigestToHex } from "../lib/cmds/verifyFlash.js";
import { decodeSecurityInfo, TargetChip } from "../lib/generated/espSerialFlasher.js";
import { createExports } from "../lib/wasm/bindings.js";
import { RxQueue, attachPort, createWasmModule } from "../lib/wasm/loader.js";
import createEspFlasherModule from "../wasm/esp_flasher.js";

test("md5DigestToHex emits 32 lowercase hex bytes", () => {
  const raw = Uint8Array.from({ length: 16 }, (_, index) => index);
  const hex = md5DigestToHex(raw);
  assert.equal(hex.length, 32);
  assert.equal(new TextDecoder().decode(hex), "000102030405060708090a0b0c0d0e0f");
});

test("decodeSecurityInfo matches the generated flag layout", () => {
  const buf = new Uint8Array(12);
  const view = new DataView(buf.buffer);
  view.setUint32(0, TargetChip.Esp32C3, true);
  view.setUint32(4, 1, true);
  view.setUint32(8, (1 << 0) | (1 << 2) | (1 << 3), true);

  const info = decodeSecurityInfo(buf);
  assert.equal(info.targetChip, TargetChip.Esp32C3);
  assert.equal(info.ecoVersion, 1);
  assert.equal(info.secureBootEnabled, true);
  assert.equal(info.secureBootAggressiveRevokeEnabled, false);
  assert.equal(info.secureDownloadModeEnabled, true);
  assert.deepEqual(info.secureBootRevokedKeys, [true, false, false]);
  assert.equal(info.flashEncryptionEnabled, false);
});

test("RxQueue copies bytes already buffered without waiting out the timeout", async () => {
  const queue = new RxQueue();
  const heap = new Uint8Array(8);
  queue.push(new Uint8Array([1, 2, 3, 4]));

  const started = Date.now();
  assert.equal(await queue.wait(4, 0), true);
  assert.ok(Date.now() - started < 50);
  queue.readInto(heap, 0, 4);
  assert.deepEqual([...heap.subarray(0, 4)], [1, 2, 3, 4]);
  assert.equal(queue.available(), 0);

  const pending = queue.wait(2, 5_000);
  queue.push(new Uint8Array([9, 8]));
  assert.equal(await pending, true);
  queue.readInto(heap, 0, 2);
  assert.deepEqual([...heap.subarray(0, 2)], [9, 8]);
});

test("connectEsp uploads the stub once and releases the session if that call fails", async () => {
  const calls = [];
  let failStub = false;
  let nextPtr = 0x10;

  const factory = async () => ({
    cwrap(name, _returnType, _argTypes, opts) {
      if (opts?.async) {
        return async () => {
          calls.push(name);
          if (name === "flasher_connect_with_stub" && failStub) {
            return 1;
          }
          return 0;
        };
      }
      return () => {
        calls.push(name);
        if (name === "flasher_port_new" || name === "flasher_session_new") {
          nextPtr += 1;
          return nextPtr;
        }
        return undefined;
      };
    },
    _malloc: () => 0x200,
    _free: () => undefined,
    HEAPU8: new Uint8Array(64),
    getValue: () => 0,
    setValue: () => undefined,
  });

  const transport = {
    baudrate: 115200,
    device: { readable: {} },
    setRxSink() {},
    async reconfigureBaud() {},
    async open() {},
  };

  const esp = await connectEsp({ transport, factory, openTransport: false, log: () => undefined });
  assert.equal(esp.connectionMode, "stub");
  assert.equal(calls.filter((name) => name === "flasher_connect_with_stub").length, 1);
  assert.equal(calls.filter((name) => name === "flasher_connect").length, 0);
  assert.equal(calls.filter((name) => name === "esp_loader_init_serial").length, 1);

  calls.length = 0;
  failStub = true;
  await assert.rejects(connectEsp({ transport, factory, openTransport: false, log: () => undefined }));
  assert.equal(calls.filter((name) => name === "flasher_connect_with_stub").length, 1);
  assert.ok(calls.includes("flasher_session_delete"));
  assert.ok(calls.includes("flasher_port_delete"));
});

function recordingTransport(pid) {
  const signals = [];
  const writes = [];
  let reacquires = 0;
  return {
    signals,
    writes,
    reacquires: () => reacquires,
    transport: {
      baudrate: 115200,
      device: { readable: true, writable: true },
      async write(data) {
        writes.push(Uint8Array.from(data));
      },
      async setSignals(next) {
        signals.push({ dtr: !!next.dataTerminalReady, rts: !!next.requestToSend });
      },
      getPid: () => pid,
      async reconfigureBaud() {},
      async reacquire() {
        reacquires += 1;
      },
      async open() {},
      setRxSink() {},
    },
  };
}

function fastTimeout(module, port) {
  const binding = module.__ports.get(port);
  binding.rxWait = async () => false;
  binding.rxAvailable = () => 0;
}

test("two sessions do not share a loader or a transport", async () => {
  const module = await createWasmModule({ factory: createEspFlasherModule });
  const exports = createExports(module);
  const first = recordingTransport(0xea60);
  const second = recordingTransport(0xea60);
  const portA = attachPort(module, exports, first.transport);
  const portB = attachPort(module, exports, second.transport);
  fastTimeout(module, portA.port);
  fastTimeout(module, portB.port);

  const loaderA = exports.sessionNew();
  const loaderB = exports.sessionNew();
  assert.notEqual(loaderA, 0);
  assert.notEqual(loaderB, 0);
  assert.notEqual(loaderA, loaderB);

  try {
    assert.equal(await exports.initSerial(loaderA, portA.port), 0);
    assert.equal(await exports.initSerial(loaderB, portB.port), 0);
    const status = await exports.connect(loaderA);
    assert.notEqual(status, 0);
    assert.ok(first.writes.length > 0);
    assert.equal(second.writes.length, 0);
  } finally {
    await exports.deinit(loaderA);
    await exports.deinit(loaderB);
    exports.sessionDelete(loaderA);
    exports.sessionDelete(loaderB);
    portA.detach();
    portB.detach();
  }
});

test("USB-Serial/JTAG reset walks through (1,1) and reacquires; classic reset does not", async () => {
  const module = await createWasmModule({ factory: createEspFlasherModule });
  const exports = createExports(module);

  const classic = recordingTransport(0xea60);
  const jtag = recordingTransport(0x1001);
  const classicPort = attachPort(module, exports, classic.transport);
  const jtagPort = attachPort(module, exports, jtag.transport);
  fastTimeout(module, classicPort.port);
  fastTimeout(module, jtagPort.port);

  const classicLoader = exports.sessionNew();
  const jtagLoader = exports.sessionNew();
  try {
    await exports.initSerial(classicLoader, classicPort.port);
    await exports.connect(classicLoader);
    await exports.initSerial(jtagLoader, jtagPort.port);
    await exports.connect(jtagLoader);

    assert.deepEqual(classic.signals.slice(0, 3), [
      { dtr: false, rts: true },
      { dtr: true, rts: false },
      { dtr: false, rts: false },
    ]);
    assert.equal(classic.reacquires(), 0);

    assert.deepEqual(jtag.signals.slice(0, 5), [
      { dtr: false, rts: false },
      { dtr: true, rts: false },
      { dtr: true, rts: true },
      { dtr: false, rts: true },
      { dtr: false, rts: false },
    ]);
    assert.equal(jtag.reacquires(), 1);
  } finally {
    await exports.deinit(classicLoader);
    await exports.deinit(jtagLoader);
    exports.sessionDelete(classicLoader);
    exports.sessionDelete(jtagLoader);
    classicPort.detach();
    jtagPort.detach();
  }
});
