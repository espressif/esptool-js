import assert from "node:assert/strict";
import test from "node:test";

import { Transport } from "../lib/index.js";

/**
 * Serial port that records open, close, and each control-line transfer.
 * A read stays pending until cancel(), then ends so the reader can drop its lock
 * without the cancel promise itself settling.
 * @returns {object} Port whose `calls` list is the transfer log.
 */
function makePort() {
  const calls = [];
  const port = {
    calls,
    lastOpen: null,
    readable: null,
    writable: { locked: false },
    getInfo() {
      return {};
    },
    async open(options) {
      calls.push(`open:${options.baudRate}`);
      this.lastOpen = options;
      this.readable = {
        locked: false,
        getReader() {
          this.locked = true;
          let releaseRead = () => {};
          const pending = new Promise((resolve) => {
            releaseRead = () => resolve({ done: true, value: undefined });
          });
          return {
            read() {
              return pending;
            },
            releaseLock() {
              if (port.readable) {
                port.readable.locked = false;
              }
            },
            cancel() {
              releaseRead();
              return new Promise(() => {});
            },
          };
        },
      };
    },
    async close() {
      calls.push("close");
      this.readable = null;
    },
    async setSignals(signals) {
      const parts = [];
      if (signals.dataTerminalReady !== undefined) {
        parts.push(`DTR=${Number(signals.dataTerminalReady)}`);
      }
      if (signals.requestToSend !== undefined) {
        parts.push(`RTS=${Number(signals.requestToSend)}`);
      }
      calls.push(parts.join(" "));
    },
  };
  return port;
}

test("reopen restores RTS, then DTR, as separate transfers", async () => {
  const port = makePort();
  const transport = new Transport(port);
  await transport.open(115200);
  await transport.setSignals({ dataTerminalReady: false, requestToSend: false });
  port.calls.length = 0;

  await transport.reconfigureBaud(921600);

  assert.equal(port.lastOpen.baudRate, 921600);
  assert.deepEqual(port.calls, ["close", "open:921600", "RTS=0", "DTR=0"]);
});

test("reopen with hardware flow control does not touch RTS or DTR", async () => {
  const port = makePort();
  const transport = new Transport(port);
  await transport.open(115200, { flowControl: "hardware" });
  port.calls.length = 0;

  await transport.reconfigureBaud(921600);

  assert.equal(port.lastOpen.flowControl, "hardware");
  assert.equal(port.lastOpen.baudRate, 921600);
  assert.deepEqual(port.calls, ["close", "open:921600"]);
});

test("in-place setBaudRate does not reopen the port or touch the lines", async () => {
  const port = makePort();
  port.setBaudRate = async (baud) => {
    port.calls.push(`setBaudRate:${baud}`);
  };
  const transport = new Transport(port);
  await transport.open(115200);
  await transport.setSignals({ dataTerminalReady: false, requestToSend: false });
  port.calls.length = 0;

  await transport.reconfigureBaud(921600);

  assert.deepEqual(port.calls, ["setBaudRate:921600"]);
});
