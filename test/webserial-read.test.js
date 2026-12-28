import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { Transport } from "../lib/index.js";

function serialInput(t) {
  // A background tab can receive serial data while timer callbacks are deferred.
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  let input;
  const port = {
    readable: new ReadableStream({
      start(controller) {
        input = controller;
      },
    }),
  };
  const transport = new Transport(port);
  const loop = transport.readLoop();
  t.after(async () => {
    port.readable = null;
    input.close();
    await loop;
  });
  return { transport, input };
}

test("serial data wakes a pending read without a timer tick", async (t) => {
  const { transport, input } = serialInput(t);
  const packet = transport.read(3000);
  input.enqueue(Uint8Array.of(0xc0, 1, 0xdb));
  await setImmediate();
  // Finish the split escape and deliver a second packet in the same chunk.
  input.enqueue(Uint8Array.of(0xdc, 2, 0xc0, 0xc0, 3, 0xc0));
  assert.deepEqual(await Promise.race([packet, setImmediate()]), Uint8Array.of(1, 0xc0, 2));
  assert.deepEqual(await transport.read(3000), Uint8Array.of(3));
});

test("a silent read times out and the next read can receive data", async (t) => {
  const { transport, input } = serialInput(t);
  const expired = assert.rejects(transport.read(100), /Serial data stream stopped/);
  t.mock.timers.tick(100);
  await expired;
  const packet = transport.read(100);
  input.enqueue(Uint8Array.of(0xc0, 4, 0xc0));
  assert.deepEqual(await Promise.race([packet, setImmediate()]), Uint8Array.of(4));
});
