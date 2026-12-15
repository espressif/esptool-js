import assert from "node:assert/strict";
import { test } from "node:test";
import { ClassicReset, Transport } from "../lib/index.js";

/**
 * Serial port that records open, close, and each control-line transfer.
 * A read returns end-of-stream so the baud-reopen reader does not stay running.
 * @returns {object} Port whose `calls` list is the transfer log.
 */
function makePort() {
  const calls = [];
  const port = {
    calls,
    readable: null,
    writable: { locked: false },
    getInfo() {
      return {};
    },
    async open(options) {
      calls.push(`open:${options.baudRate}`);
      this.readable = {
        locked: false,
        getReader() {
          this.locked = true;
          return {
            async read() {
              return { done: true, value: undefined };
            },
            releaseLock() {
              if (port.readable) {
                port.readable.locked = false;
              }
              port.readable = null;
            },
            cancel() {
              return Promise.resolve();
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

test("reopen after classic reset restores RTS, then DTR, as separate transfers", async () => {
  const port = makePort();
  const transport = new Transport(port);
  await transport.connect(115200);
  await new ClassicReset(transport, 1).reset();
  port.calls.length = 0;

  const reopened = await transport.changeBaudrate(921600);

  assert.equal(reopened, true);
  assert.deepEqual(port.calls, ["close", "open:921600", "RTS=0", "DTR=0"]);
});

test("USB-OTG reopen leaves RTS and DTR alone", async () => {
  const port = makePort();
  const transport = new Transport(port);
  await transport.connect(115200);
  await new ClassicReset(transport, 1).reset();
  port.calls.length = 0;

  const reopened = await transport.changeBaudrate(921600, {}, false);

  assert.equal(reopened, true);
  assert.deepEqual(port.calls, ["close", "open:921600"]);
});

test("reopen with hardware flow control does not touch RTS or DTR", async () => {
  const port = makePort();
  const transport = new Transport(port);
  await transport.connect(115200);
  await new ClassicReset(transport, 1).reset();
  port.calls.length = 0;

  const reopened = await transport.changeBaudrate(921600, { flowControl: "hardware" });

  assert.equal(reopened, true);
  assert.deepEqual(port.calls, ["close", "open:921600"]);
});

test("in-place setBaudRate does not reopen the port or touch the lines", async () => {
  const port = makePort();
  port.setBaudRate = async (baud) => {
    port.calls.push(`setBaudRate:${baud}`);
  };
  const transport = new Transport(port);
  await transport.connect(115200);
  await new ClassicReset(transport, 1).reset();
  port.calls.length = 0;

  const reopened = await transport.changeBaudrate(921600);

  assert.equal(reopened, false);
  assert.deepEqual(port.calls, ["setBaudRate:921600"]);
});
