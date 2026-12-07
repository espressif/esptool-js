# Javascript implementation of esptool

This repository contains a Javascript flasher for Espressif chips, backed by
[`esp-serial-flasher`](https://github.com/espressif/esp-serial-flasher) compiled to WebAssembly
and the [Web Serial API](https://wicg.github.io/serial/). It works in Google Chrome and Microsoft Edge
[version 89 or later](https://developer.mozilla.org/en-US/docs/Web/API/Serial#browser_compatibility)
(and Chrome on Android via [web-serial-polyfill](https://github.com/google/web-serial-polyfill)).

The public API follows the style of [esptool’s Python module API](https://docs.espressif.com/projects/esptool/en/latest/esp32/esptool/scripting.html)
(`connectEsp`, `writeFlash`, `eraseFlash`, `readFlash`, `loadRam`, …).

The package calls [`esp-serial-flasher`](https://github.com/espressif/esp-serial-flasher) for the UART
protocol (flash erase/read/deflate, RAM download, MAC, registers, security info, reset, connect).
Image tooling (`elf2image`, `mergeBin`) remains out of scope for now. `TargetChip` and `EspLoaderError`
are generated from the public C headers (`npm run generate:esp-api`).

## Installation

**NPM**

```bash
npm install --save esptool-js
```

**Yarn**

```bash
yarn add esptool-js
```

## How to use

```typescript
import { Transport, connectEsp, disconnectEsp, writeFlash, detectFlashSize } from "esptool-js";

const transport = await Transport.requestPort();
await transport.open(115200);

const esp = await connectEsp({ transport, baudrate: 921600, openTransport: false });
const size = await detectFlashSize(esp);
console.log("Flash size:", size);

await writeFlash(esp, [{ address: 0x10000, data: firmwareBytes }], {
  onProgress: (pct) => console.log(`${pct.toFixed(1)}%`),
});

await disconnectEsp(esp);
await transport.close();
```

When bundling, ensure `wasm/esp_flasher.js` and `wasm/esp_flasher.wasm` from the package are
available to the browser (or pass `factory` / `wasmUrl` into `connectEsp`).

### Flashing an Intel HEX file

A merged `.bin` is one contiguous image, so the bytes between partitions are written too. A sparse Intel HEX file leaves those gaps out. `idf.py merge-bin --format hex` and `esptool merge-bin --format hex` produce that kind of file. `parseIntelHex` splits it into one `{ address, data }` entry per contiguous region. The addresses are the offsets stored in the HEX records, including extended linear and extended segment address records. Pass the segments straight to `writeFlash`. Each segment is programmed on its own, so sectors with no HEX records stay on the device.

`parseIntelHex` throws if two regions share a 4 KiB flash sector, because the erase for each region covers that whole sector. A HEX file built by encoding a padded `merged.bin` still contains the gap bytes, and flashing it writes those partitions too.

```typescript
import { parseIntelHex, writeFlash } from "esptool-js";

const segments = parseIntelHex(await file.text());
await writeFlash(esp, segments);
```

## Building from source

### Prerequisites

- Node.js + npm
- [CMake](https://cmake.org/) 3.22+
- [Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html)

```bash
git clone https://github.com/emscripten-core/emsdk.git ~/emsdk
cd ~/emsdk
./emsdk install 6.0.6
./emsdk activate 6.0.6
source ./emsdk_env.sh

# In the esptool-js repo:
git submodule update --init --recursive
```

### Build

```bash
source ~/emsdk/emsdk_env.sh   # every new shell
npm install
npm run build:wasm            # native/ → wasm/esp_flasher.{js,wasm}
npm run build:js              # tsc + rollup
# or: npm run build           # wasm + js
```

### Test with the example

```bash
source ~/emsdk/emsdk_env.sh
npm run build:wasm
npm run build:js
cd examples/typescript
npm install
npm run parcel:dev
```

Open http://localhost:1234 in Chrome or Edge (Web Serial requires HTTPS or localhost).

### Common failures

| Symptom | Fix |
|---|---|
| `emcmake: command not found` | `source ~/emsdk/emsdk_env.sh` |
| Missing submodule | `git submodule update --init --recursive` |
| Stale WASM in the browser | Rebuild with `npm run build:wasm` and hard-refresh |
| Web Serial denied | Use Chrome/Edge on `localhost` or HTTPS |

## API overview

| Export | Role |
|---|---|
| `Transport` | Web Serial open/close, RX queue, baud reconfigure, USB-JTAG reacquire |
| `connectEsp` / `disconnectEsp` | One connect (stub, ROM, or secure download) plus teardown |
| `detectFlashSize` | SPI flash size in bytes |
| `writeFlash` | Multi-image flash write (optional `compress` / `skipVerify`) |
| `parseIntelHex` | Split a sparse Intel HEX file into `{ address, data }` regions |
| `eraseFlash` / `eraseRegion` | Chip / region erase |
| `readFlash` | Read flash into `Uint8Array` |
| `readMac` / `getTarget` / `getSecurityInfo` | Chip identity |
| `getChipInfo` / `formatChipInfo` | esptool-style description, features, crystal, MAC |
| `readRegister` / `writeRegister` | Register access |
| `loadRam` | RAM download + jump to entrypoint |
| `resetChip` | Hard reset target |
| `verifyFlash` | Verify an image at an address. Hashes it with `md5` unless a 16-byte digest is passed |

## License

Apache-2.0. See [LICENSE](LICENSE).
