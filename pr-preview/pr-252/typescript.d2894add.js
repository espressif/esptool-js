
function $parcel$export(e, n, v, s) {
  Object.defineProperty(e, n, {get: v, set: s, enumerable: true, configurable: true});
}

      var $parcel$global = globalThis;
    
var $parcel$modules = {};
var $parcel$inits = {};

var parcelRequire = $parcel$global["parcelRequire477f"];

if (parcelRequire == null) {
  parcelRequire = function(id) {
    if (id in $parcel$modules) {
      return $parcel$modules[id].exports;
    }
    if (id in $parcel$inits) {
      var init = $parcel$inits[id];
      delete $parcel$inits[id];
      var module = {id: id, exports: {}};
      $parcel$modules[id] = module;
      init.call(module.exports, module, module.exports);
      return module.exports;
    }
    var err = new Error("Cannot find module '" + id + "'");
    err.code = 'MODULE_NOT_FOUND';
    throw err;
  };

  parcelRequire.register = function register(id, init) {
    $parcel$inits[id] = init;
  };

  $parcel$global["parcelRequire477f"] = parcelRequire;
}

var parcelRegister = parcelRequire.register;
parcelRegister("b44km", function(module, exports) {

$parcel$export(module.exports, "default", () => $80e36cbcae08fdfe$export$2e2bcd8739ae039);

var $3TupF = parcelRequire("3TupF");


async function $80e36cbcae08fdfe$var$createEspFlasherModule(moduleArg = {}) {
    var Module = moduleArg;
    var ENVIRONMENT_IS_WEB = !!globalThis.window;
    var ENVIRONMENT_IS_WORKER = !!globalThis.WorkerGlobalScope;
    var ENVIRONMENT_IS_NODE = globalThis.process?.versions?.node && globalThis.process?.type != "renderer";
    if (ENVIRONMENT_IS_NODE) {
        const { createRequire: createRequire } = await (parcelRequire("eTleH"));
        var require1 = createRequire("file:///../../wasm/esp_flasher.js");
    }
    var programArgs = [];
    var thisProgram = "./this.program";
    var quit_ = (status, toThrow)=>{
        throw toThrow;
    };
    var _scriptName = "file:///../../wasm/esp_flasher.js";
    var scriptDirectory = "";
    function locateFile(path) {
        if (Module["locateFile"]) return Module["locateFile"](path, scriptDirectory);
        return scriptDirectory + path;
    }
    var readAsync, readBinary;
    if (ENVIRONMENT_IS_NODE) {
        var fs = require1("node:fs");
        if (_scriptName.startsWith("file:")) scriptDirectory = require1("node:path").dirname(require1("node:url").fileURLToPath(_scriptName)) + "/";
        readBinary = (filename)=>{
            filename = isFileURI(filename) ? new URL(filename) : filename;
            var ret = fs.readFileSync(filename);
            return ret;
        };
        readAsync = async (filename, binary = true)=>{
            filename = isFileURI(filename) ? new URL(filename) : filename;
            var ret = fs.readFileSync(filename, binary ? undefined : "utf8");
            return ret;
        };
        if ($3TupF.argv.length > 1) thisProgram = $3TupF.argv[1].replace(/\\/g, "/");
        programArgs = $3TupF.argv.slice(2);
        quit_ = (status, toThrow)=>{
            $3TupF.exitCode = status;
            throw toThrow;
        };
    } else if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
        try {
            scriptDirectory = new URL(".", _scriptName).href;
        } catch  {}
        readAsync = async (url)=>{
            var response = await fetch(url, {
                credentials: "same-origin"
            });
            if (response.ok) return response.arrayBuffer();
            throw new Error(response.status + " : " + response.url);
        };
    }
    var out = console.log.bind(console);
    var err = console.error.bind(console);
    var wasmBinary;
    var ABORT = false;
    var EXITSTATUS;
    var isFileURI = (filename)=>filename.startsWith("file://");
    class EmscriptenEH {
    }
    class EmscriptenSjLj extends EmscriptenEH {
    }
    var runtimeInitialized = false;
    function getMemoryBuffer() {
        return wasmMemory.buffer;
    }
    function updateMemoryViews() {
        if (HEAP8?.buffer?.resizable) return;
        var b = getMemoryBuffer();
        Module["HEAP8"] = HEAP8 = new Int8Array(b);
        HEAP16 = new Int16Array(b);
        Module["HEAPU8"] = HEAPU8 = new Uint8Array(b);
        HEAP32 = new Int32Array(b);
        Module["HEAPU32"] = HEAPU32 = new Uint32Array(b);
        HEAPF32 = new Float32Array(b);
        HEAPF64 = new Float64Array(b);
        HEAP64 = new BigInt64Array(b);
    }
    function preRun() {
        var preRun = Module["preRun"];
        if (preRun) {
            if (typeof preRun == "function") preRun = [
                preRun
            ];
            onPreRuns.push(...preRun);
        }
        callRuntimeCallbacks(onPreRuns);
    }
    function initRuntime() {
        runtimeInitialized = true;
        wasmExports["n"]();
    }
    function postRun() {
        var postRun = Module["postRun"];
        if (postRun) {
            if (typeof postRun == "function") postRun = [
                postRun
            ];
            onPostRuns.push(...postRun);
        }
        callRuntimeCallbacks(onPostRuns);
    }
    function abort(what) {
        Module["onAbort"]?.(what);
        what = `Aborted(${what})`;
        err(what);
        ABORT = true;
        what += ". Build with -sASSERTIONS for more info.";
        var e = new WebAssembly.RuntimeError(what);
        throw e;
    }
    var wasmBinaryFile;
    function findWasmBinary() {
        if (Module["locateFile"]) return locateFile("esp_flasher.wasm");
        return new URL((parcelRequire("cNTzK"))).href;
    }
    function getBinarySync(file) {
        if (readBinary) return readBinary(file);
        throw "both async and sync fetching of the wasm failed";
    }
    async function getWasmBinary(binaryFile) {
        if (!wasmBinary) try {
            var response = await readAsync(binaryFile);
            return new Uint8Array(response);
        } catch  {}
        return getBinarySync(binaryFile);
    }
    async function instantiateArrayBuffer(binaryFile, imports) {
        try {
            var binary = await getWasmBinary(binaryFile);
            var instance = await WebAssembly.instantiate(binary, imports);
            return instance;
        } catch (reason) {
            err(`failed to asynchronously prepare wasm: ${reason}`);
            abort(reason);
        }
    }
    async function instantiateAsync(binary, binaryFile, imports) {
        if (!binary && !ENVIRONMENT_IS_NODE) try {
            var response = fetch(binaryFile, {
                credentials: "same-origin"
            });
            var instantiationResult = await WebAssembly.instantiateStreaming(response, imports);
            return instantiationResult;
        } catch (reason) {
            err(`wasm streaming compile failed: ${reason}`);
            err("falling back to ArrayBuffer instantiation");
        }
        return instantiateArrayBuffer(binaryFile, imports);
    }
    function getWasmImports() {
        var imports = {
            a: wasmImports
        };
        return imports;
    }
    async function createWasm() {
        function receiveInstance(instance) {
            wasmExports = instance.exports;
            wasmExports = Asyncify.instrumentWasmExports(wasmExports);
            assignWasmExports(wasmExports);
            updateMemoryViews();
            return wasmExports;
        }
        function receiveInstantiationResult(result) {
            return receiveInstance(result["instance"]);
        }
        var info = getWasmImports();
        var instantiateWasm = Module["instantiateWasm"];
        if (instantiateWasm) return new Promise((resolve)=>{
            instantiateWasm(info, (inst)=>resolve(receiveInstance(inst)));
        });
        wasmBinaryFile ??= findWasmBinary();
        var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
        var exports = receiveInstantiationResult(result);
        return exports;
    }
    class ExitStatus {
        name = "ExitStatus";
        constructor(status){
            this.message = `Program terminated with exit(${status})`;
            this.status = status;
        }
    }
    var HEAP8;
    var callRuntimeCallbacks = (callbacks)=>{
        while(callbacks.length > 0)callbacks.shift()(Module);
    };
    var onPostRuns = [];
    var onPreRuns = [];
    var dynCalls = {};
    var noExitRuntime = true;
    var stackRestore = (val)=>__emscripten_stack_restore(val);
    var stackSave = ()=>_emscripten_stack_get_current();
    var _emscripten_get_now = ()=>performance.now();
    var getHeapMax = ()=>2147483648;
    var alignMemory = (size, alignment)=>Math.ceil(size / alignment) * alignment;
    var growMemory = (size)=>{
        var oldHeapSize = wasmMemory.buffer.byteLength;
        var pages = (size - oldHeapSize + 65535) / 65536 | 0;
        try {
            wasmMemory.grow(pages);
            updateMemoryViews();
            return 1;
        } catch (e) {}
    };
    var HEAPU8;
    var _emscripten_resize_heap = (requestedSize)=>{
        var oldSize = HEAPU8.length;
        requestedSize >>>= 0;
        var maxHeapSize = getHeapMax();
        if (requestedSize > maxHeapSize) return false;
        for(var cutDown = 1; cutDown <= 4; cutDown *= 2){
            var overGrownHeapSize = oldSize * (1 + .2 / cutDown);
            overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
            var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
            var replacement = growMemory(newSize);
            if (replacement) return true;
        }
        return false;
    };
    var runAndAbortIfError = (func)=>{
        try {
            return func();
        } catch (e) {
            abort(e);
        }
    };
    var handleException = (e)=>{
        if (e instanceof ExitStatus || e == "unwind") return EXITSTATUS;
        quit_(1, e);
    };
    var runtimeKeepaliveCounter = 0;
    var keepRuntimeAlive = ()=>noExitRuntime || runtimeKeepaliveCounter > 0;
    var _proc_exit = (code)=>{
        EXITSTATUS = code;
        if (!keepRuntimeAlive()) {
            Module["onExit"]?.(code);
            ABORT = true;
        }
        quit_(code, new ExitStatus(code));
    };
    var exitJS = (status, implicit)=>{
        EXITSTATUS = status;
        _proc_exit(status);
    };
    var _exit = exitJS;
    var maybeExit = ()=>{
        if (!keepRuntimeAlive()) try {
            _exit(EXITSTATUS);
        } catch (e) {
            handleException(e);
        }
    };
    var callUserCallback = (func)=>{
        if (ABORT) return;
        try {
            return func();
        } catch (e) {
            handleException(e);
        } finally{
            maybeExit();
        }
    };
    var runtimeKeepalivePush = ()=>{
        runtimeKeepaliveCounter += 1;
    };
    var runtimeKeepalivePop = ()=>{
        runtimeKeepaliveCounter -= 1;
    };
    var HEAP32;
    var HEAPU32;
    var Asyncify = {
        instrumentWasmImports (imports) {
            var importPattern = /^(invoke_.*|__asyncjs__.*)$/;
            for (let [x, original] of Object.entries(imports))if (typeof original == "function") {
                let isAsyncifyImport = original.isAsync || importPattern.test(x);
            }
        },
        instrumentFunction (original) {
            var wrapper = (...args)=>{
                Asyncify.exportCallStack.push(original);
                try {
                    return original(...args);
                } finally{
                    if (!ABORT) {
                        var top = Asyncify.exportCallStack.pop();
                        Asyncify.maybeStopUnwind();
                    }
                }
            };
            Asyncify.funcWrappers.set(original, wrapper);
            return wrapper;
        },
        instrumentWasmExports (exports) {
            var ret = {};
            for (let [x, original] of Object.entries(exports))if (typeof original == "function") {
                var wrapper = Asyncify.instrumentFunction(original);
                ret[x] = wrapper;
            } else ret[x] = original;
            return ret;
        },
        State: {
            Normal: 0,
            Unwinding: 1,
            Rewinding: 2,
            Disabled: 3
        },
        state: 0,
        StackSize: 4096,
        currData: null,
        handleSleepReturnValue: 0,
        exportCallStack: [],
        callstackFuncToId: new Map,
        callStackIdToFunc: new Map,
        funcWrappers: new Map,
        callStackId: 0,
        asyncPromiseHandlers: null,
        sleepCallbacks: [],
        getCallStackId (func) {
            if (!Asyncify.callstackFuncToId.has(func)) {
                var id = Asyncify.callStackId++;
                Asyncify.callstackFuncToId.set(func, id);
                Asyncify.callStackIdToFunc.set(id, func);
            }
            return Asyncify.callstackFuncToId.get(func);
        },
        maybeStopUnwind () {
            if (Asyncify.currData && Asyncify.state === Asyncify.State.Unwinding && !Asyncify.exportCallStack.length) {
                Asyncify.state = Asyncify.State.Normal;
                runAndAbortIfError(_asyncify_stop_unwind);
                if (typeof Fibers != "undefined") Fibers.trampoline();
            }
        },
        whenDone () {
            return new Promise((resolve, reject)=>{
                Asyncify.asyncPromiseHandlers = {
                    resolve: resolve,
                    reject: reject
                };
            });
        },
        allocateData () {
            var ptr = _malloc(12 + Asyncify.StackSize);
            Asyncify.setDataHeader(ptr, ptr + 12, Asyncify.StackSize);
            Asyncify.setDataRewindFunc(ptr);
            return ptr;
        },
        setDataHeader (ptr, stack, stackSize) {
            HEAPU32[ptr >> 2] = stack;
            HEAPU32[ptr + 4 >> 2] = stack + stackSize;
        },
        setDataRewindFunc (ptr) {
            var bottomOfCallStack = Asyncify.exportCallStack[0];
            var rewindId = Asyncify.getCallStackId(bottomOfCallStack);
            HEAP32[ptr + 8 >> 2] = rewindId;
        },
        getDataRewindFunc (ptr) {
            var id = HEAP32[ptr + 8 >> 2];
            var func = Asyncify.callStackIdToFunc.get(id);
            return func;
        },
        doRewind (ptr) {
            var original = Asyncify.getDataRewindFunc(ptr);
            var func = Asyncify.funcWrappers.get(original);
            return callUserCallback(func);
        },
        handleSleep (startAsync) {
            if (ABORT) return;
            if (Asyncify.state === Asyncify.State.Normal) {
                var reachedCallback = false;
                var reachedAfterCallback = false;
                startAsync((handleSleepReturnValue = 0)=>{
                    if (ABORT) return;
                    Asyncify.handleSleepReturnValue = handleSleepReturnValue;
                    reachedCallback = true;
                    if (!reachedAfterCallback) return;
                    Asyncify.state = Asyncify.State.Rewinding;
                    runAndAbortIfError(()=>_asyncify_start_rewind(Asyncify.currData));
                    if (typeof MainLoop != "undefined" && MainLoop.func) MainLoop.resume();
                    var asyncWasmReturnValue, isError = false;
                    try {
                        asyncWasmReturnValue = Asyncify.doRewind(Asyncify.currData);
                    } catch (err) {
                        asyncWasmReturnValue = err;
                        isError = true;
                    }
                    var handled = false;
                    if (!Asyncify.currData) {
                        var asyncPromiseHandlers = Asyncify.asyncPromiseHandlers;
                        if (asyncPromiseHandlers) {
                            Asyncify.asyncPromiseHandlers = null;
                            (isError ? asyncPromiseHandlers.reject : asyncPromiseHandlers.resolve)(asyncWasmReturnValue);
                            handled = true;
                        }
                    }
                    if (isError && !handled) throw asyncWasmReturnValue;
                });
                reachedAfterCallback = true;
                if (!reachedCallback) {
                    Asyncify.state = Asyncify.State.Unwinding;
                    Asyncify.currData = Asyncify.allocateData();
                    if (typeof MainLoop != "undefined" && MainLoop.func) MainLoop.pause();
                    runAndAbortIfError(()=>_asyncify_start_unwind(Asyncify.currData));
                }
            } else if (Asyncify.state === Asyncify.State.Rewinding) {
                Asyncify.state = Asyncify.State.Normal;
                runAndAbortIfError(_asyncify_stop_rewind);
                _free(Asyncify.currData);
                Asyncify.currData = null;
                Asyncify.sleepCallbacks.forEach(callUserCallback);
            } else abort(`invalid state: ${Asyncify.state}`);
            return Asyncify.handleSleepReturnValue;
        },
        handleAsync: (startAsync)=>Asyncify.handleSleep(async (wakeUp)=>{
                wakeUp(await startAsync());
            })
    };
    var UTF8Decoder = globalThis.TextDecoder && new TextDecoder;
    var findStringEnd = (heapOrArray, idx, maxBytesToRead, ignoreNul)=>{
        var maxIdx = idx + maxBytesToRead;
        if (ignoreNul) return maxIdx;
        while(heapOrArray[idx] && !(idx >= maxIdx))++idx;
        return idx;
    };
    var UTF8ArrayToString = (heapOrArray, idx = 0, maxBytesToRead, ignoreNul)=>{
        var endPtr = findStringEnd(heapOrArray, idx, maxBytesToRead, ignoreNul);
        if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
        var str = "";
        while(idx < endPtr){
            var u0 = heapOrArray[idx++];
            if (!(u0 & 128)) {
                str += String.fromCharCode(u0);
                continue;
            }
            var u1 = heapOrArray[idx++] & 63;
            if ((u0 & 224) == 192) {
                str += String.fromCharCode((u0 & 31) << 6 | u1);
                continue;
            }
            var u2 = heapOrArray[idx++] & 63;
            if ((u0 & 240) == 224) u0 = (u0 & 15) << 12 | u1 << 6 | u2;
            else u0 = (u0 & 7) << 18 | u1 << 12 | u2 << 6 | heapOrArray[idx++] & 63;
            if (u0 < 65536) str += String.fromCharCode(u0);
            else {
                var ch = u0 - 65536;
                str += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
            }
        }
        return str;
    };
    var UTF8ToString = (ptr, maxBytesToRead, ignoreNul)=>ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead, ignoreNul) : "";
    var getCFunc = (ident)=>{
        var func = Module["_" + ident];
        return func;
    };
    var writeArrayToMemory = (array, buffer)=>{
        HEAP8.set(array, buffer);
    };
    var lengthBytesUTF8 = (str)=>{
        var len = 0;
        for(var i = 0; i < str.length; ++i){
            var c = str.charCodeAt(i);
            if (c <= 127) len++;
            else if (c <= 2047) len += 2;
            else if (c >= 55296 && c <= 57343) {
                len += 4;
                ++i;
            } else len += 3;
        }
        return len;
    };
    var stringToUTF8Array = (str, heap, outIdx, maxBytesToWrite)=>{
        if (!(maxBytesToWrite > 0)) return 0;
        var startIdx = outIdx;
        var endIdx = outIdx + maxBytesToWrite - 1;
        for(var i = 0; i < str.length; ++i){
            var u = str.codePointAt(i);
            if (u <= 127) {
                if (outIdx >= endIdx) break;
                heap[outIdx++] = u;
            } else if (u <= 2047) {
                if (outIdx + 1 >= endIdx) break;
                heap[outIdx++] = 192 | u >> 6;
                heap[outIdx++] = 128 | u & 63;
            } else if (u <= 65535) {
                if (outIdx + 2 >= endIdx) break;
                heap[outIdx++] = 224 | u >> 12;
                heap[outIdx++] = 128 | u >> 6 & 63;
                heap[outIdx++] = 128 | u & 63;
            } else {
                if (outIdx + 3 >= endIdx) break;
                heap[outIdx++] = 240 | u >> 18;
                heap[outIdx++] = 128 | u >> 12 & 63;
                heap[outIdx++] = 128 | u >> 6 & 63;
                heap[outIdx++] = 128 | u & 63;
                i++;
            }
        }
        heap[outIdx] = 0;
        return outIdx - startIdx;
    };
    var stringToUTF8 = (str, outPtr, maxBytesToWrite)=>stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
    var stackAlloc = (sz)=>__emscripten_stack_alloc(sz);
    var stringToUTF8OnStack = (str)=>{
        var size = lengthBytesUTF8(str) + 1;
        var ret = stackAlloc(size);
        stringToUTF8(str, ret, size);
        return ret;
    };
    var ccall = (ident, returnType, argTypes, args, opts)=>{
        var toC = {
            string: (str)=>{
                var ret = 0;
                if (str !== null && str !== undefined && str !== 0) ret = stringToUTF8OnStack(str);
                return ret;
            },
            array: (arr)=>{
                var ret = stackAlloc(arr.length);
                writeArrayToMemory(arr, ret);
                return ret;
            }
        };
        function convertReturnValue(ret) {
            if (returnType === "string") return UTF8ToString(ret);
            if (returnType === "boolean") return Boolean(ret);
            return ret;
        }
        var func = getCFunc(ident);
        var cArgs = [];
        var stack = 0;
        if (args) for(var i = 0; i < args.length; i++){
            var converter = toC[argTypes[i]];
            if (converter) {
                if (!stack) stack = stackSave();
                cArgs[i] = converter(args[i]);
            } else cArgs[i] = args[i];
        }
        var previousAsync = Asyncify.currData;
        var ret = func(...cArgs);
        function onDone(ret) {
            runtimeKeepalivePop();
            if (stack) stackRestore(stack);
            return convertReturnValue(ret);
        }
        var asyncMode = opts?.async;
        runtimeKeepalivePush();
        if (Asyncify.currData != previousAsync) return Asyncify.whenDone().then(onDone);
        ret = onDone(ret);
        if (asyncMode) return Promise.resolve(ret);
        return ret;
    };
    var cwrap = (ident, returnType, argTypes, opts)=>{
        var numericArgs = !argTypes || argTypes.every((type)=>type === "number" || type === "boolean");
        var numericRet = returnType !== "string";
        if (numericRet && numericArgs && !opts) return getCFunc(ident);
        return (...args)=>ccall(ident, returnType, argTypes, args, opts);
    };
    var HEAP16;
    var HEAPF32;
    var HEAPF64;
    var HEAP64;
    function getValue(ptr, type = "i8") {
        if (type.endsWith("*")) type = "*";
        switch(type){
            case "i1":
                return HEAP8[ptr];
            case "i8":
                return HEAP8[ptr];
            case "i16":
                return HEAP16[ptr >> 1];
            case "i32":
                return HEAP32[ptr >> 2];
            case "i64":
                return HEAP64[ptr >> 3];
            case "float":
                return HEAPF32[ptr >> 2];
            case "double":
                return HEAPF64[ptr >> 3];
            case "*":
                return HEAPU32[ptr >> 2];
            default:
                abort(`invalid type for getValue: ${type}`);
        }
    }
    function setValue(ptr, value, type = "i8") {
        if (type.endsWith("*")) type = "*";
        switch(type){
            case "i1":
                HEAP8[ptr] = value;
                break;
            case "i8":
                HEAP8[ptr] = value;
                break;
            case "i16":
                HEAP16[ptr >> 1] = value;
                break;
            case "i32":
                HEAP32[ptr >> 2] = value;
                break;
            case "i64":
                HEAP64[ptr >> 3] = BigInt(value);
                break;
            case "float":
                HEAPF32[ptr >> 2] = value;
                break;
            case "double":
                HEAPF64[ptr >> 3] = value;
                break;
            case "*":
                HEAPU32[ptr >> 2] = value;
                break;
            default:
                abort(`invalid type for setValue: ${type}`);
        }
    }
    if (Module["noExitRuntime"]) noExitRuntime = Module["noExitRuntime"];
    if (Module["print"]) out = Module["print"];
    if (Module["printErr"]) err = Module["printErr"];
    if (Module["arguments"]) programArgs = Module["arguments"];
    if (Module["thisProgram"]) thisProgram = Module["thisProgram"];
    var preInit = Module["preInit"];
    if (preInit) {
        if (typeof preInit == "function") Module["preInit"] = preInit = [
            preInit
        ];
        while(preInit.length > 0)preInit.shift()();
    }
    Module["cwrap"] = cwrap;
    Module["setValue"] = setValue;
    Module["getValue"] = getValue;
    Module["UTF8ToString"] = UTF8ToString;
    function __asyncjs__js_serial_write(port, data, size) {
        return Asyncify.handleAsync(async ()=>{
            const binding = Module.__ports?.get(port);
            if (!binding) {
                console.error("[ERROR] No port binding registered for", port);
                return -1;
            }
            try {
                await binding.transport.write(HEAPU8.slice(data, data + size));
                return 0;
            } catch (error) {
                console.error("[ERROR] Serial write failed:", error);
                return -1;
            }
        });
    }
    function js_serial_try_read(port, data, size) {
        const binding = Module.__ports?.get(port);
        if (!binding || binding.rxAvailable() < size) return -1;
        binding.rxRead(data, size);
        return 0;
    }
    function __asyncjs__js_serial_wait_read(port, data, size, timeout_ms) {
        return Asyncify.handleAsync(async ()=>{
            const binding = Module.__ports?.get(port);
            if (!binding) {
                console.error("[ERROR] No port binding registered for", port);
                return -1;
            }
            try {
                const ok = await binding.rxWait(size, timeout_ms);
                if (!ok) return -2;
                binding.rxRead(data, size);
                return 0;
            } catch (error) {
                console.error("[ERROR] Serial read failed:", error);
                return -1;
            }
        });
    }
    function js_serial_clear(port) {
        Module.__ports?.get(port)?.rxClear();
    }
    function js_transport_pid(port) {
        const binding = Module.__ports?.get(port);
        const pid = binding ? binding.transport.getPid() : undefined;
        return typeof pid === "number" ? pid : -1;
    }
    function __asyncjs__js_set_signals(port, dtr, rts) {
        return Asyncify.handleAsync(async ()=>{
            const binding = Module.__ports?.get(port);
            if (!binding) return;
            try {
                await binding.transport.setSignals({
                    dataTerminalReady: !!dtr,
                    requestToSend: !!rts
                });
            } catch (error) {
                Module.__log?.("[D] setSignals failed: " + (error && error.message || error));
            }
        });
    }
    function __asyncjs__js_reacquire(port) {
        return Asyncify.handleAsync(async ()=>{
            const binding = Module.__ports?.get(port);
            if (!binding) return -1;
            try {
                await binding.transport.reacquire();
                return 0;
            } catch (error) {
                const message = "device did not come back after reset: " + (error && error.message || error);
                console.error("[ERROR] " + message);
                Module.__log?.("[E] " + message);
                return -1;
            }
        });
    }
    function __asyncjs__js_change_baud_rate(port, new_baud) {
        return Asyncify.handleAsync(async ()=>{
            const binding = Module.__ports?.get(port);
            if (!binding) {
                console.error("[ERROR] No port binding registered for", port);
                return 1;
            }
            try {
                await binding.transport.reconfigureBaud(new_baud);
                return 0;
            } catch (error) {
                console.error("[ERROR] Baud rate change failed:", error);
                return 1;
            }
        });
    }
    function __asyncjs__js_delay_ms(ms) {
        return Asyncify.handleAsync(async ()=>{
            await new Promise((resolve)=>setTimeout(resolve, ms));
        });
    }
    function js_debug_print(str) {
        const message = UTF8ToString(str);
        if (typeof Module.__log === "function") Module.__log(message);
        else console.log(message);
    }
    var _flasher_port_new, _flasher_port_delete, _free, _flasher_session_new, _flasher_session_delete, _flasher_connect, _flasher_connect_with_stub, _flasher_connect_secure_download, _flasher_flash_start, _flasher_flash_write, _flasher_flash_finish, _flasher_flash_deflate_start, _flasher_flash_deflate_write, _flasher_flash_deflate_finish, _flasher_mem_start, _flasher_mem_write, _flasher_mem_finish, _flasher_get_security_info, _esp_loader_init_serial, _esp_loader_deinit, _esp_loader_get_target, _esp_loader_flash_detect_size, _esp_loader_flash_verify_known_md5, _esp_loader_flash_erase, _esp_loader_flash_erase_region, _esp_loader_flash_read, _esp_loader_read_mac, _esp_loader_read_register, _esp_loader_write_register, _esp_loader_change_transmission_rate, _esp_loader_reset_target, _malloc, __emscripten_stack_restore, __emscripten_stack_alloc, _emscripten_stack_get_current, dynCall_ii, dynCall_vi, dynCall_vii, dynCall_viiii, dynCall_iii, dynCall_iiiii, dynCall_iiii, dynCall_iiiiii, dynCall_iidiiiii, _asyncify_start_unwind, _asyncify_stop_unwind, _asyncify_start_rewind, _asyncify_stop_rewind, memory, __indirect_function_table, wasmMemory;
    function assignWasmExports(wasmExports) {
        _flasher_port_new = Module["_flasher_port_new"] = wasmExports["o"];
        _flasher_port_delete = Module["_flasher_port_delete"] = wasmExports["p"];
        _free = Module["_free"] = wasmExports["q"];
        _flasher_session_new = Module["_flasher_session_new"] = wasmExports["r"];
        _flasher_session_delete = Module["_flasher_session_delete"] = wasmExports["s"];
        _flasher_connect = Module["_flasher_connect"] = wasmExports["t"];
        _flasher_connect_with_stub = Module["_flasher_connect_with_stub"] = wasmExports["u"];
        _flasher_connect_secure_download = Module["_flasher_connect_secure_download"] = wasmExports["v"];
        _flasher_flash_start = Module["_flasher_flash_start"] = wasmExports["w"];
        _flasher_flash_write = Module["_flasher_flash_write"] = wasmExports["x"];
        _flasher_flash_finish = Module["_flasher_flash_finish"] = wasmExports["y"];
        _flasher_flash_deflate_start = Module["_flasher_flash_deflate_start"] = wasmExports["z"];
        _flasher_flash_deflate_write = Module["_flasher_flash_deflate_write"] = wasmExports["A"];
        _flasher_flash_deflate_finish = Module["_flasher_flash_deflate_finish"] = wasmExports["B"];
        _flasher_mem_start = Module["_flasher_mem_start"] = wasmExports["C"];
        _flasher_mem_write = Module["_flasher_mem_write"] = wasmExports["D"];
        _flasher_mem_finish = Module["_flasher_mem_finish"] = wasmExports["E"];
        _flasher_get_security_info = Module["_flasher_get_security_info"] = wasmExports["F"];
        _esp_loader_init_serial = Module["_esp_loader_init_serial"] = wasmExports["G"];
        _esp_loader_deinit = Module["_esp_loader_deinit"] = wasmExports["H"];
        _esp_loader_get_target = Module["_esp_loader_get_target"] = wasmExports["I"];
        _esp_loader_flash_detect_size = Module["_esp_loader_flash_detect_size"] = wasmExports["J"];
        _esp_loader_flash_verify_known_md5 = Module["_esp_loader_flash_verify_known_md5"] = wasmExports["K"];
        _esp_loader_flash_erase = Module["_esp_loader_flash_erase"] = wasmExports["L"];
        _esp_loader_flash_erase_region = Module["_esp_loader_flash_erase_region"] = wasmExports["M"];
        _esp_loader_flash_read = Module["_esp_loader_flash_read"] = wasmExports["N"];
        _esp_loader_read_mac = Module["_esp_loader_read_mac"] = wasmExports["O"];
        _esp_loader_read_register = Module["_esp_loader_read_register"] = wasmExports["P"];
        _esp_loader_write_register = Module["_esp_loader_write_register"] = wasmExports["Q"];
        _esp_loader_change_transmission_rate = Module["_esp_loader_change_transmission_rate"] = wasmExports["R"];
        _esp_loader_reset_target = Module["_esp_loader_reset_target"] = wasmExports["S"];
        _malloc = Module["_malloc"] = wasmExports["T"];
        __emscripten_stack_restore = wasmExports["U"];
        __emscripten_stack_alloc = wasmExports["V"];
        _emscripten_stack_get_current = wasmExports["W"];
        dynCall_ii = dynCalls["ii"] = wasmExports["X"];
        dynCall_vi = dynCalls["vi"] = wasmExports["Y"];
        dynCall_vii = dynCalls["vii"] = wasmExports["Z"];
        dynCall_viiii = dynCalls["viiii"] = wasmExports["_"];
        dynCall_iii = dynCalls["iii"] = wasmExports["$"];
        dynCall_iiiii = dynCalls["iiiii"] = wasmExports["aa"];
        dynCall_iiii = dynCalls["iiii"] = wasmExports["ba"];
        dynCall_iiiiii = dynCalls["iiiiii"] = wasmExports["ca"];
        dynCall_iidiiiii = dynCalls["iidiiiii"] = wasmExports["da"];
        _asyncify_start_unwind = wasmExports["ea"];
        _asyncify_stop_unwind = wasmExports["fa"];
        _asyncify_start_rewind = wasmExports["ga"];
        _asyncify_stop_rewind = wasmExports["ha"];
        memory = wasmMemory = wasmExports["m"];
        __indirect_function_table = wasmExports["__indirect_function_table"];
    }
    var wasmImports = {
        i: __asyncjs__js_change_baud_rate,
        b: __asyncjs__js_delay_ms,
        e: __asyncjs__js_reacquire,
        l: __asyncjs__js_serial_wait_read,
        h: __asyncjs__js_serial_write,
        a: __asyncjs__js_set_signals,
        d: _emscripten_get_now,
        k: _emscripten_resize_heap,
        j: js_debug_print,
        c: js_serial_clear,
        g: js_serial_try_read,
        f: js_transport_pid
    };
    async function run() {
        preRun();
        var setStatus = Module["setStatus"];
        if (setStatus) {
            setStatus("Running...");
            await new Promise((resolve)=>setTimeout(resolve, 1));
            setTimeout(setStatus, 1, "");
        }
        if (ABORT) return;
        initRuntime();
        Module["onRuntimeInitialized"]?.();
        postRun();
    }
    var wasmExports;
    wasmExports = await createWasm();
    await run();
    return Module;
}
var $80e36cbcae08fdfe$export$2e2bcd8739ae039 = $80e36cbcae08fdfe$var$createEspFlasherModule;

});
parcelRegister("3TupF", function(module, exports) {
// shim for using process in browser
var $2d5e198f73ba9b15$var$process = module.exports = {};
// cached from whatever global is present so that test runners that stub it
// don't break things.  But we need to wrap it in a try catch in case it is
// wrapped in strict mode code which doesn't define any globals.  It's inside a
// function because try/catches deoptimize in certain engines.
var $2d5e198f73ba9b15$var$cachedSetTimeout;
var $2d5e198f73ba9b15$var$cachedClearTimeout;
function $2d5e198f73ba9b15$var$defaultSetTimout() {
    throw new Error('setTimeout has not been defined');
}
function $2d5e198f73ba9b15$var$defaultClearTimeout() {
    throw new Error('clearTimeout has not been defined');
}
(function() {
    try {
        if (typeof setTimeout === 'function') $2d5e198f73ba9b15$var$cachedSetTimeout = setTimeout;
        else $2d5e198f73ba9b15$var$cachedSetTimeout = $2d5e198f73ba9b15$var$defaultSetTimout;
    } catch (e) {
        $2d5e198f73ba9b15$var$cachedSetTimeout = $2d5e198f73ba9b15$var$defaultSetTimout;
    }
    try {
        if (typeof clearTimeout === 'function') $2d5e198f73ba9b15$var$cachedClearTimeout = clearTimeout;
        else $2d5e198f73ba9b15$var$cachedClearTimeout = $2d5e198f73ba9b15$var$defaultClearTimeout;
    } catch (e) {
        $2d5e198f73ba9b15$var$cachedClearTimeout = $2d5e198f73ba9b15$var$defaultClearTimeout;
    }
})();
function $2d5e198f73ba9b15$var$runTimeout(fun) {
    if ($2d5e198f73ba9b15$var$cachedSetTimeout === setTimeout) //normal enviroments in sane situations
    return setTimeout(fun, 0);
    // if setTimeout wasn't available but was latter defined
    if (($2d5e198f73ba9b15$var$cachedSetTimeout === $2d5e198f73ba9b15$var$defaultSetTimout || !$2d5e198f73ba9b15$var$cachedSetTimeout) && setTimeout) {
        $2d5e198f73ba9b15$var$cachedSetTimeout = setTimeout;
        return setTimeout(fun, 0);
    }
    try {
        // when when somebody has screwed with setTimeout but no I.E. maddness
        return $2d5e198f73ba9b15$var$cachedSetTimeout(fun, 0);
    } catch (e) {
        try {
            // When we are in I.E. but the script has been evaled so I.E. doesn't trust the global object when called normally
            return $2d5e198f73ba9b15$var$cachedSetTimeout.call(null, fun, 0);
        } catch (e) {
            // same as above but when it's a version of I.E. that must have the global object for 'this', hopfully our context correct otherwise it will throw a global error
            return $2d5e198f73ba9b15$var$cachedSetTimeout.call(this, fun, 0);
        }
    }
}
function $2d5e198f73ba9b15$var$runClearTimeout(marker) {
    if ($2d5e198f73ba9b15$var$cachedClearTimeout === clearTimeout) //normal enviroments in sane situations
    return clearTimeout(marker);
    // if clearTimeout wasn't available but was latter defined
    if (($2d5e198f73ba9b15$var$cachedClearTimeout === $2d5e198f73ba9b15$var$defaultClearTimeout || !$2d5e198f73ba9b15$var$cachedClearTimeout) && clearTimeout) {
        $2d5e198f73ba9b15$var$cachedClearTimeout = clearTimeout;
        return clearTimeout(marker);
    }
    try {
        // when when somebody has screwed with setTimeout but no I.E. maddness
        return $2d5e198f73ba9b15$var$cachedClearTimeout(marker);
    } catch (e) {
        try {
            // When we are in I.E. but the script has been evaled so I.E. doesn't  trust the global object when called normally
            return $2d5e198f73ba9b15$var$cachedClearTimeout.call(null, marker);
        } catch (e) {
            // same as above but when it's a version of I.E. that must have the global object for 'this', hopfully our context correct otherwise it will throw a global error.
            // Some versions of I.E. have different rules for clearTimeout vs setTimeout
            return $2d5e198f73ba9b15$var$cachedClearTimeout.call(this, marker);
        }
    }
}
var $2d5e198f73ba9b15$var$queue = [];
var $2d5e198f73ba9b15$var$draining = false;
var $2d5e198f73ba9b15$var$currentQueue;
var $2d5e198f73ba9b15$var$queueIndex = -1;
function $2d5e198f73ba9b15$var$cleanUpNextTick() {
    if (!$2d5e198f73ba9b15$var$draining || !$2d5e198f73ba9b15$var$currentQueue) return;
    $2d5e198f73ba9b15$var$draining = false;
    if ($2d5e198f73ba9b15$var$currentQueue.length) $2d5e198f73ba9b15$var$queue = $2d5e198f73ba9b15$var$currentQueue.concat($2d5e198f73ba9b15$var$queue);
    else $2d5e198f73ba9b15$var$queueIndex = -1;
    if ($2d5e198f73ba9b15$var$queue.length) $2d5e198f73ba9b15$var$drainQueue();
}
function $2d5e198f73ba9b15$var$drainQueue() {
    if ($2d5e198f73ba9b15$var$draining) return;
    var timeout = $2d5e198f73ba9b15$var$runTimeout($2d5e198f73ba9b15$var$cleanUpNextTick);
    $2d5e198f73ba9b15$var$draining = true;
    var len = $2d5e198f73ba9b15$var$queue.length;
    while(len){
        $2d5e198f73ba9b15$var$currentQueue = $2d5e198f73ba9b15$var$queue;
        $2d5e198f73ba9b15$var$queue = [];
        while(++$2d5e198f73ba9b15$var$queueIndex < len)if ($2d5e198f73ba9b15$var$currentQueue) $2d5e198f73ba9b15$var$currentQueue[$2d5e198f73ba9b15$var$queueIndex].run();
        $2d5e198f73ba9b15$var$queueIndex = -1;
        len = $2d5e198f73ba9b15$var$queue.length;
    }
    $2d5e198f73ba9b15$var$currentQueue = null;
    $2d5e198f73ba9b15$var$draining = false;
    $2d5e198f73ba9b15$var$runClearTimeout(timeout);
}
$2d5e198f73ba9b15$var$process.nextTick = function(fun) {
    var args = new Array(arguments.length - 1);
    if (arguments.length > 1) for(var i = 1; i < arguments.length; i++)args[i - 1] = arguments[i];
    $2d5e198f73ba9b15$var$queue.push(new $2d5e198f73ba9b15$var$Item(fun, args));
    if ($2d5e198f73ba9b15$var$queue.length === 1 && !$2d5e198f73ba9b15$var$draining) $2d5e198f73ba9b15$var$runTimeout($2d5e198f73ba9b15$var$drainQueue);
};
// v8 likes predictible objects
function $2d5e198f73ba9b15$var$Item(fun, array) {
    this.fun = fun;
    this.array = array;
}
$2d5e198f73ba9b15$var$Item.prototype.run = function() {
    this.fun.apply(null, this.array);
};
$2d5e198f73ba9b15$var$process.title = 'browser';
$2d5e198f73ba9b15$var$process.browser = true;
$2d5e198f73ba9b15$var$process.env = {};
$2d5e198f73ba9b15$var$process.argv = [];
$2d5e198f73ba9b15$var$process.version = ''; // empty string to avoid regexp issues
$2d5e198f73ba9b15$var$process.versions = {};
function $2d5e198f73ba9b15$var$noop() {}
$2d5e198f73ba9b15$var$process.on = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.addListener = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.once = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.off = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.removeListener = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.removeAllListeners = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.emit = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.prependListener = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.prependOnceListener = $2d5e198f73ba9b15$var$noop;
$2d5e198f73ba9b15$var$process.listeners = function(name) {
    return [];
};
$2d5e198f73ba9b15$var$process.binding = function(name) {
    throw new Error('process.binding is not supported');
};
$2d5e198f73ba9b15$var$process.cwd = function() {
    return '/';
};
$2d5e198f73ba9b15$var$process.chdir = function(dir) {
    throw new Error('process.chdir is not supported');
};
$2d5e198f73ba9b15$var$process.umask = function() {
    return 0;
};

});

parcelRegister("eTleH", function(module, exports) {
module.exports = import("3Ykzv").then(()=>parcelRequire('XDU19'));

});

parcelRegister("cNTzK", function(module, exports) {
module.exports = import.meta.resolve("6dAzC");

});


/**
 * Public API.
 *
 * Domain operations and the types their signatures mention. The WASM module,
 * scratch allocator and raw cwrap surface stay internal.
 */ /**
 * Web Serial transport adapted for the esp-serial-flasher WASM port.
 * Owns port lifecycle, the background RX loop, and baud reconfigure.
 */ class $f85288b2321f99cc$export$86495b081fef8e52 {
    constructor(device){
        this.device = device;
        this.baudrate = 115200;
        this.backgroundReading = false;
        this.readLoopPromise = null;
        this.writeChain = Promise.resolve();
        this.reconfiguring = false;
        this.rxSink = null;
        this.rxObservers = new Set();
        this.onDeviceLostCallback = null;
        /** Set by the disconnect event; cleared once reacquire() has acted on it. */ this.deviceLost = false;
        this.disconnectHandler = null;
        /** Undefined until open(), setSignals(), or hardReset() has set RTS. A reopen then leaves the line alone. */ this.rtsState = undefined;
        this.dtrState = false;
        /** Options from the last open(), reused when the port is reopened at a new baud. */ this.serialOptions = {
            dataBits: 8,
            stopBits: 1,
            parity: "none",
            bufferSize: 1048576,
            flowControl: "none"
        };
    }
    /**
     * Request a serial port from the user (Web Serial).
     * @param options
     */ static async requestPort(options) {
        const device = await navigator.serial.requestPort(options);
        return new $f85288b2321f99cc$export$86495b081fef8e52(device);
    }
    /**
     * Install the exclusive consumer of received bytes.
     *
     * There is at most one, because a flasher session has to be the only thing
     * dequeuing protocol bytes. Passing null detaches it (console-only mode).
     * Observers may coexist with a sink and never consume bytes.
     * @param sink
     */ setRxSink(sink) {
        this.rxSink = sink;
    }
    /**
     * Register a passive observer of raw RX chunks (serial monitor, logger).
     * @param observer
     * @returns {() => void} A function that removes this observer.
     */ addRxObserver(observer) {
        this.rxObservers.add(observer);
        return ()=>{
            this.rxObservers.delete(observer);
        };
    }
    /**
     * Drop buffered bytes. Called around every operation that invalidates the stream.
     */ clearRx() {
        var _a;
        (_a = this.rxSink) === null || _a === void 0 || _a.clear();
    }
    dispatchRx(chunk) {
        var _a;
        (_a = this.rxSink) === null || _a === void 0 || _a.push(chunk);
        this.rxObservers.forEach((observer)=>observer(chunk));
    }
    setDeviceLostCallback(callback) {
        this.onDeviceLostCallback = callback;
    }
    /**
     * Replace the underlying SerialPort (e.g. after device reconnect).
     * Caller must open() again after updating.
     * @param newDevice
     */ updateDevice(newDevice) {
        this.device = newDevice;
    }
    getInfo() {
        const info = this.device.getInfo();
        return info.usbVendorId && info.usbProductId ? `WebSerial VendorID 0x${info.usbVendorId.toString(16)} ProductID 0x${info.usbProductId.toString(16)}` : "";
    }
    getPid() {
        return this.device.getInfo().usbProductId;
    }
    /**
     * Open the serial port and start the background reader.
     * @param baudRate
     * @param options
     */ async open(baudRate = 115200, options = {}) {
        var _a, _b, _c, _d, _e;
        this.baudrate = baudRate;
        // A disconnect latched while no session was running says nothing about the
        // device we are opening now.
        this.deviceLost = false;
        this.serialOptions = {
            dataBits: (_a = options.dataBits) !== null && _a !== void 0 ? _a : 8,
            stopBits: (_b = options.stopBits) !== null && _b !== void 0 ? _b : 1,
            parity: (_c = options.parity) !== null && _c !== void 0 ? _c : "none",
            bufferSize: (_d = options.bufferSize) !== null && _d !== void 0 ? _d : 1048576,
            flowControl: (_e = options.flowControl) !== null && _e !== void 0 ? _e : "none"
        };
        // A failed signal write must not look like RTS was set, or the next reopen would drive the lines.
        this.rtsState = undefined;
        await this.device.open(this.openOptions(baudRate));
        try {
            await this.setSignals({
                dataTerminalReady: false,
                requestToSend: false
            });
        } catch  {
        // Some adapters do not support signal control.
        }
        if (navigator.serial) {
            this.disconnectHandler = (event)=>{
                var _a;
                if (event.target === this.device) {
                    // Latched for reacquire(): the event fires even when the device returns
                    // too quickly for a poll of getPorts() to ever observe it missing.
                    this.deviceLost = true;
                    (_a = this.onDeviceLostCallback) === null || _a === void 0 || _a.call(this);
                }
            };
            navigator.serial.addEventListener("disconnect", this.disconnectHandler);
        }
        this.clearRx();
        this.startBackgroundReader();
    }
    /**
     * @param baud
     * @param serialOptions
     * @deprecated Use open()
     */ async connect(baud = 115200, serialOptions = {}) {
        await this.open(baud, serialOptions);
    }
    startBackgroundReader() {
        if (this.backgroundReading) return;
        this.backgroundReading = true;
        this.readLoopPromise = (async ()=>{
            try {
                if (!this.device.readable) return;
                const reader = this.device.readable.getReader();
                this.reader = reader;
                while(this.backgroundReading)try {
                    const { value: value, done: done } = await reader.read();
                    if (done) break;
                    if (value && value.length > 0) this.dispatchRx(value);
                } catch  {
                    if (this.backgroundReading) break;
                }
            } finally{
                this.backgroundReading = false;
                if (this.reader) {
                    try {
                        this.reader.releaseLock();
                    } catch  {
                    // ignore
                    }
                    this.reader = undefined;
                }
                this.readLoopPromise = null;
            }
        })();
    }
    async stopBackgroundReader() {
        if (!this.backgroundReading && !this.readLoopPromise) return;
        this.backgroundReading = false;
        const pending = this.readLoopPromise;
        if (this.reader) // The read loop can release its lock before the driver's cancel promise settles.
        try {
            this.reader.cancel().catch(()=>{
            // The loop releases the reader in finally even when cancel fails.
            });
        } catch  {
        // ignore
        }
        await this.waitForStreamsToUnlock();
        if (pending) try {
            await pending;
        } catch  {
        // ignore
        }
    }
    /**
     * Wait until the readable and writable streams are unlocked.
     * Gives up after 2 seconds so a stuck reader cannot block close() forever.
     */ async waitForStreamsToUnlock() {
        var _a, _b;
        const deadline = Date.now() + 2000;
        while(((_a = this.device.readable) === null || _a === void 0 ? void 0 : _a.locked) || ((_b = this.device.writable) === null || _b === void 0 ? void 0 : _b.locked)){
            if (Date.now() >= deadline) throw new Error("Serial streams did not unlock before closing the port");
            await new Promise((resolve)=>setTimeout(resolve, 10));
        }
    }
    openOptions(baudRate) {
        var _a, _b, _c, _d, _e;
        return {
            baudRate: baudRate,
            dataBits: (_a = this.serialOptions.dataBits) !== null && _a !== void 0 ? _a : 8,
            stopBits: (_b = this.serialOptions.stopBits) !== null && _b !== void 0 ? _b : 1,
            parity: (_c = this.serialOptions.parity) !== null && _c !== void 0 ? _c : "none",
            bufferSize: (_d = this.serialOptions.bufferSize) !== null && _d !== void 0 ? _d : 1048576,
            flowControl: (_e = this.serialOptions.flowControl) !== null && _e !== void 0 ? _e : "none"
        };
    }
    rememberLines(signals) {
        if (signals.dataTerminalReady !== undefined) this.dtrState = signals.dataTerminalReady;
        if (signals.requestToSend !== undefined) this.rtsState = signals.requestToSend;
    }
    async releaseWriter(closeWriter) {
        if (!this.writer) return;
        try {
            if (closeWriter) await this.writer.close();
        } catch  {
        // ignore
        }
        try {
            this.writer.releaseLock();
        } catch  {
        // ignore
        }
        this.writer = undefined;
    }
    /**
     * Write raw bytes to the serial port (used by WASM port ops).
     * @param data
     */ async write(data) {
        if (!this.device.writable) throw new Error("Serial port not open or not writable");
        if (this.reconfiguring) throw new Error("Cannot write while serial port is reconfiguring");
        this.writeChain = this.writeChain.then(async ()=>{
            var _a;
            if (!this.device.writable) throw new Error("Serial port became unavailable during write");
            const writer = (_a = this.writer) !== null && _a !== void 0 ? _a : this.device.writable.getWriter();
            this.writer = writer;
            await writer.write(data);
        });
        try {
            await this.writeChain;
        } catch (err) {
            await this.releaseWriter(false);
            this.writeChain = Promise.resolve();
            throw err;
        }
    }
    async setSignals(signals) {
        await this.device.setSignals(signals);
        this.rememberLines(signals);
    }
    /**
     * Hard-reset the target (esptool HardReset / linux_port DTR_RTS).
     * Pulses EN low via RTS while keeping BOOT/IO0 high (DTR deasserted).
     * Classic USB-UART wiring: DTR→IO0, RTS→EN (inverted transistors).
     * @param resetHoldMs
     */ async hardReset(resetHoldMs = 100) {
        await this.setSignals({
            dataTerminalReady: false,
            requestToSend: true
        });
        await new Promise((resolve)=>setTimeout(resolve, resetHoldMs));
        await this.setSignals({
            dataTerminalReady: false,
            requestToSend: false
        });
        this.clearRx();
    }
    /**
     * Change host baud. setBaudRate changes the rate in place.
     * A port reopen restores RTS and then DTR so the auto-reset circuit does not power-cycle the chip.
     * @param newBaud
     */ async reconfigureBaud(newBaud) {
        if (this.baudrate === newBaud) return;
        if (typeof this.device.setBaudRate === "function") {
            await this.device.setBaudRate(newBaud);
            this.baudrate = newBaud;
            this.clearRx();
            return;
        }
        try {
            await this.writeChain;
        } catch  {
        // ignore pending write errors before reconfigure
        }
        this.reconfiguring = true;
        try {
            await this.releaseWriter(false);
            await this.stopBackgroundReader();
            this.clearRx();
            await this.device.close();
            await this.device.open(this.openOptions(newBaud));
            this.clearRx();
            if (this.rtsState !== undefined && this.serialOptions.flowControl !== "hardware") {
                // Restore RTS before DTR. Releasing DTR first can assert reset on auto-reset circuits.
                await this.setSignals({
                    requestToSend: this.rtsState
                });
                await this.setSignals({
                    dataTerminalReady: this.dtrState
                });
            }
            this.startBackgroundReader();
            this.baudrate = newBaud;
        } finally{
            this.reconfiguring = false;
        }
    }
    /**
     * Re-acquire the device after it re-enumerates on the USB bus.
     *
     * An ESP32 with a built-in USB-Serial/JTAG peripheral hosts its own USB
     * device, so resetting the chip into the bootloader takes that device off the
     * bus. Chrome's SerialPort handle is then bound to something that no longer
     * exists.
     *
     * An external USB-UART bridge stays enumerated while the chip behind it
     * resets, so this is only needed for the USB-JTAG reset path. The RX sink and
     * observers are preserved: the session owning them is mid-connect.
     * @param timeoutMs How long to wait for the device to come back.
     */ async reacquire(timeoutMs = 8000) {
        const baud = this.baudrate;
        const sleep = (ms)=>new Promise((resolve)=>setTimeout(resolve, ms));
        /*
         * Identity, not VID/PID. getInfo() exposes only usbVendorId/usbProductId,
         * so two identical boards are indistinguishable by it. Chrome hands back
         * the same SerialPort instance for a device the origin has been granted.
         */ const original = this.device;
        // Whether the chip re-enumerates is not deterministic. Polling getPorts()
        // races a drop-and-return that finishes inside one poll interval. The
        // disconnect event is queued regardless of how fast the device comes back.
        await sleep(400);
        if (!this.deviceLost && this.device.writable) // Never left the bus. Closing here would re-drive the control lines and
        // undo the download mode we just entered.
        return;
        this.deviceLost = false;
        await this.releaseDevice();
        const resolve = async ()=>{
            const present = await navigator.serial.getPorts();
            const same = present.find((port)=>port === original);
            if (same) return same;
            if (present.length === 1) return present[0];
            if (present.length === 0) return undefined;
            throw new Error(`${present.length} devices are granted; cannot tell which one returned after the reset`);
        };
        const deadline = Date.now() + timeoutMs;
        let lastError = null;
        while(Date.now() < deadline){
            const port = await resolve();
            if (port) try {
                this.device = port;
                await this.open(baud);
                if (this.device.writable) return;
                await this.releaseDevice();
            } catch (error) {
                lastError = error;
            }
            await sleep(100);
        }
        const detail = lastError instanceof Error ? `: ${lastError.message}` : "";
        throw new Error(`Device did not return to the bus within ${timeoutMs} ms${detail}`);
    }
    /**
     * Tear down everything bound to the current SerialPort, keeping the RX sink,
     * observers and baud rate so a reacquire() can resume the same session.
     */ async releaseDevice() {
        // Drop the writer before the unlock wait, or a held write lock fails the deadline.
        await this.releaseWriter(true);
        await this.stopBackgroundReader();
        if (this.disconnectHandler && navigator.serial) {
            navigator.serial.removeEventListener("disconnect", this.disconnectHandler);
            this.disconnectHandler = null;
        }
        try {
            await this.device.close();
        } catch  {
        // Already gone; that is the case this exists for.
        }
        this.writeChain = Promise.resolve();
    }
    async close() {
        var _a, _b;
        this.rxObservers.clear();
        // Drop the writer before the unlock wait, or a held write lock fails the deadline.
        await this.releaseWriter(true);
        await this.stopBackgroundReader();
        this.clearRx();
        if (this.disconnectHandler && navigator.serial) {
            navigator.serial.removeEventListener("disconnect", this.disconnectHandler);
            this.disconnectHandler = null;
        }
        if (this.device) try {
            let attempts = 0;
            while((((_a = this.device.readable) === null || _a === void 0 ? void 0 : _a.locked) || ((_b = this.device.writable) === null || _b === void 0 ? void 0 : _b.locked)) && attempts < 10){
                await new Promise((resolve)=>setTimeout(resolve, 100));
                attempts++;
            }
            await this.device.close();
        } catch  {
        // ignore
        }
        this.writeChain = Promise.resolve();
        this.baudrate = 115200;
    }
    /** @deprecated Use close() */ async disconnect() {
        await this.close();
    }
}


function $a54a1b3e2ae1b2a3$var$sleep(ms) {
    return new Promise((resolve)=>setTimeout(resolve, ms));
}
const $a54a1b3e2ae1b2a3$var$WCH_VID = 0x1a86;
const $a54a1b3e2ae1b2a3$var$CH343_PID = 0x55d3;
const $a54a1b3e2ae1b2a3$var$CH341_BAUDBASE_FACTOR = 1532620800;
const $a54a1b3e2ae1b2a3$var$CH341_BAUDBASE_DIVMAX = 3;
const $a54a1b3e2ae1b2a3$var$CH340_INIT = 0xa1;
const $a54a1b3e2ae1b2a3$var$CH340_SET_BAUDRATE = 0x9a;
const $a54a1b3e2ae1b2a3$var$CH340_SET_HANDSHAKE = 0xa4;
const $a54a1b3e2ae1b2a3$var$VENDOR_CLASS = 0xff;
const $a54a1b3e2ae1b2a3$var$MAX_TRANSFER_SIZE = 64;
/**
 * Throw when a USB transfer did not complete successfully.
 * @param {object} result USB transfer result.
 * @param {string} action Description of the operation for the error message.
 */ function $a54a1b3e2ae1b2a3$var$assertTransferOk(result, action) {
    if (result.status !== "ok") throw new Error(`CH340 ${action} failed: ${result.status}`);
}
class $a54a1b3e2ae1b2a3$export$a4b8013f1b846cf0 {
    /**
     * Wrap an already-selected USBDevice.
     * @param {object} usbDevice CH340/CH341 USB device.
     */ constructor(usbDevice){
        this.usbDevice = usbDevice;
        this.readable = null;
        this.writable = null;
        this.interfaceNumber = null;
        this.endpointIn = null;
        this.endpointOut = null;
        this.currentDtr = false;
        this.currentRts = false;
        this.controlQueue = Promise.resolve();
        this.readLoopRunning = false;
    }
    /**
     * Prompt for a WCH USB-serial device (VID 0x1a86). CH343 (PID 0x55d3) is rejected.
     * @returns {Promise<WebUSBSerialPort>} Adapter for the selected device.
     */ static async requestPort() {
        if (!navigator.usb) throw new Error("WebUSB is not available in this browser");
        const device = await navigator.usb.requestDevice({
            filters: [
                {
                    vendorId: $a54a1b3e2ae1b2a3$var$WCH_VID
                }
            ]
        });
        if (device.productId === $a54a1b3e2ae1b2a3$var$CH343_PID) throw new Error("CH343 is a CDC device; use the Web Serial API instead of WebUSBSerialPort");
        return new $a54a1b3e2ae1b2a3$export$a4b8013f1b846cf0(device);
    }
    /**
     * USB vendor and product identifiers.
     * @returns {object} Vendor and product IDs.
     */ getInfo() {
        return {
            usbVendorId: this.usbDevice.vendorId,
            usbProductId: this.usbDevice.productId
        };
    }
    /**
     * Open the device, claim the vendor bulk interface, and initialize CH340 UART.
     * @param {SerialOptions} options Serial options. Only baudRate is applied on CH340.
     */ async open(options = {}) {
        var _a;
        const baudRate = (_a = options.baudRate) !== null && _a !== void 0 ? _a : 115200;
        if (this.usbDevice.opened) await this.close();
        await this.usbDevice.open();
        if (!this.usbDevice.configuration || this.usbDevice.configuration.configurationValue !== 1) await this.usbDevice.selectConfiguration(1);
        this.claimBulkInterface();
        if (this.interfaceNumber === null || this.endpointIn === null || this.endpointOut === null) throw new Error("No CH340 vendor bulk IN/OUT interface found");
        try {
            await this.usbDevice.claimInterface(this.interfaceNumber);
        } catch (error) {
            const failure = new Error(`Unable to claim the CH340 USB interface. On desktop OS the kernel driver often owns the device. ${error}`);
            failure.cause = error;
            throw failure;
        }
        await this.vendorOut($a54a1b3e2ae1b2a3$var$CH340_INIT, 0, 0);
        await this.setBaudRate(baudRate);
        await this.setSignals({
            dataTerminalReady: false,
            requestToSend: false
        });
        this.createStreams();
    }
    /**
     * Change baud rate in place using CH340 vendor request 0x9A.
     * @param {number} baudRate New baud rate.
     */ async setBaudRate(baudRate) {
        let factor = Math.floor($a54a1b3e2ae1b2a3$var$CH341_BAUDBASE_FACTOR / baudRate);
        let divisor = $a54a1b3e2ae1b2a3$var$CH341_BAUDBASE_DIVMAX;
        while(factor > 0xfff0 && divisor > 0){
            factor >>= 3;
            divisor--;
        }
        if (factor > 0xfff0) throw new Error(`Baudrate ${baudRate} is not supported by CH340`);
        factor = 0x10000 - factor;
        const a = factor & 0xff00 | divisor;
        const b = factor & 0xff;
        await this.vendorOut($a54a1b3e2ae1b2a3$var$CH340_SET_BAUDRATE, 0x1312, a);
        await this.vendorOut($a54a1b3e2ae1b2a3$var$CH340_SET_BAUDRATE, 0x0f2c, b);
        await $a54a1b3e2ae1b2a3$var$sleep(50);
    }
    /**
     * Set DTR/RTS via CH340 handshake request 0xA4.
     * @param {object} signals Control-line values.
     * @param {boolean} [signals.dataTerminalReady] DTR line.
     * @param {boolean} [signals.requestToSend] RTS line.
     */ async setSignals(signals) {
        if (signals.dataTerminalReady !== undefined) this.currentDtr = signals.dataTerminalReady;
        if (signals.requestToSend !== undefined) this.currentRts = signals.requestToSend;
        const value = ~((this.currentDtr ? 32 : 0) | (this.currentRts ? 64 : 0)) & 0xffff;
        await this.vendorOut($a54a1b3e2ae1b2a3$var$CH340_SET_HANDSHAKE, value, 0);
    }
    /**
     * Release the USB interface and close the device.
     */ async close() {
        this.readLoopRunning = false;
        this.readable = null;
        this.writable = null;
        if (this.usbDevice.opened) {
            if (this.interfaceNumber !== null) try {
                await this.usbDevice.releaseInterface(this.interfaceNumber);
            } catch  {
            // Interface may already be released after a disconnect.
            }
            await this.usbDevice.close();
        }
        this.interfaceNumber = null;
        this.endpointIn = null;
        this.endpointOut = null;
    }
    /**
     * Use with Transport. setBaudRate lets reconfigureBaud change baud in place.
     * @returns {FlasherPort} This adapter as the transport's port.
     */ asSerialPort() {
        return this;
    }
    /**
     * Locate the vendor class 0xFF bulk IN/OUT interface.
     */ claimBulkInterface() {
        const config = this.usbDevice.configuration;
        if (!config) throw new Error("USB device has no configuration");
        for (const iface of config.interfaces)for (const alternate of iface.alternates){
            if (alternate.interfaceClass !== $a54a1b3e2ae1b2a3$var$VENDOR_CLASS) continue;
            let inEndpoint = null;
            let outEndpoint = null;
            for (const endpoint of alternate.endpoints){
                if (endpoint.type === "bulk" && endpoint.direction === "in") inEndpoint = endpoint.endpointNumber;
                else if (endpoint.type === "bulk" && endpoint.direction === "out") outEndpoint = endpoint.endpointNumber;
            }
            if (inEndpoint !== null && outEndpoint !== null) {
                this.interfaceNumber = iface.interfaceNumber;
                this.endpointIn = inEndpoint;
                this.endpointOut = outEndpoint;
                return;
            }
        }
    }
    /**
     * Serialize vendor control transfers.
     * @param {number} request bRequest.
     * @param {number} value wValue.
     * @param {number} index wIndex.
     */ async vendorOut(request, value, index) {
        const run = this.controlQueue.then(async ()=>{
            if (!this.usbDevice.opened) throw new Error("CH340 device is not open");
            const result = await this.usbDevice.controlTransferOut({
                requestType: "vendor",
                recipient: "device",
                request: request,
                value: value,
                index: index
            });
            $a54a1b3e2ae1b2a3$var$assertTransferOk(result, `control request 0x${request.toString(16)}`);
        });
        this.controlQueue = run.then(()=>undefined, ()=>undefined);
        await run;
    }
    /**
     * Create ReadableStream / WritableStream over bulk endpoints.
     */ createStreams() {
        const endpointIn = this.endpointIn;
        const endpointOut = this.endpointOut;
        if (endpointIn === null || endpointOut === null) throw new Error("CH340 bulk endpoints are not configured");
        this.readLoopRunning = true;
        this.readable = new ReadableStream({
            pull: async (controller)=>{
                while(this.readLoopRunning && this.usbDevice.opened)try {
                    const result = await this.usbDevice.transferIn(endpointIn, $a54a1b3e2ae1b2a3$var$MAX_TRANSFER_SIZE);
                    if (result.status === "stall") {
                        await this.usbDevice.clearHalt("in", endpointIn);
                        continue;
                    }
                    if (result.status === "ok" && result.data && result.data.byteLength > 0) {
                        controller.enqueue(new Uint8Array(result.data.buffer, result.data.byteOffset, result.data.byteLength));
                        return;
                    }
                } catch (error) {
                    if (!this.readLoopRunning || !this.usbDevice.opened) return;
                    throw error;
                }
            },
            cancel: ()=>{
                this.readLoopRunning = false;
            }
        });
        this.writable = new WritableStream({
            write: async (chunk)=>{
                if (!this.usbDevice.opened) throw new Error("CH340 device is not open");
                const result = await this.usbDevice.transferOut(endpointOut, new Uint8Array(chunk));
                $a54a1b3e2ae1b2a3$var$assertTransferOk(result, "bulk OUT");
            }
        });
    }
}


/**
 * Session setup.
 *
 * Stub-or-not is one call, not a ROM connect followed by a second connect.
 * connectionMode is assigned at the call site, so it cannot drift from C.
 */ /**
 * Bindings to the WASM module.
 *
 * Companion to native/wasm_port.c. The split between the two files is by what
 * each side is in a position to know:
 *
 *   - Calls taking only scalars bind straight to esp_loader_*.
 *   - Calls needing a cfg struct filled go through a flasher_* wrapper, because
 *     struct layout is C's business. No field offset appears in this file, so an
 *     upstream layout change is a C compile error on a field name rather than a
 *     silently misaligned flash parameter at runtime.
 *   - Which call to make stays TypeScript's business. The wrappers carry no
 *     policy: stub-or-ROM, baud sequencing and block sizes are decided in ops/.
 *
 * The loader and the cfg structs live in one C-side session from
 * flasher_session_new(), so the library's _state (sequence numbers, the MD5
 * context) survives start -> write* -> finish as it is meant to. Scratch holds
 * only what JS itself needs: an out-parameter word and a reused payload buffer.
 */ /**
 * Generated by scripts/generate-esp-api.mjs from esp-serial-flasher public headers.
 * Do not edit by hand.
 */ /** Values from target_chip_t in esp_loader.h. */ var $43292515e4603796$export$9183d8d8a3fef820;
(function(TargetChip) {
    TargetChip[TargetChip["Esp8266"] = 0] = "Esp8266";
    TargetChip[TargetChip["Esp32"] = 1] = "Esp32";
    TargetChip[TargetChip["Esp32S2"] = 2] = "Esp32S2";
    TargetChip[TargetChip["Esp32C3"] = 3] = "Esp32C3";
    TargetChip[TargetChip["Esp32S3"] = 4] = "Esp32S3";
    TargetChip[TargetChip["Esp32C2"] = 5] = "Esp32C2";
    TargetChip[TargetChip["Esp32C5"] = 6] = "Esp32C5";
    TargetChip[TargetChip["Esp32H2"] = 7] = "Esp32H2";
    TargetChip[TargetChip["Esp32C6"] = 8] = "Esp32C6";
    TargetChip[TargetChip["Esp32P4"] = 9] = "Esp32P4";
    TargetChip[TargetChip["Esp32C61"] = 10] = "Esp32C61";
    TargetChip[TargetChip["Unknown"] = 11] = "Unknown";
})($43292515e4603796$export$9183d8d8a3fef820 || ($43292515e4603796$export$9183d8d8a3fef820 = {}));
const $43292515e4603796$export$da05bfa6aa627d3 = 11;
const $43292515e4603796$var$TARGET_CHIP_NAMES = {
    0: "ESP8266",
    1: "ESP32",
    2: "ESP32-S2",
    3: "ESP32-C3",
    4: "ESP32-S3",
    5: "ESP32-C2",
    6: "ESP32-C5",
    7: "ESP32-H2",
    8: "ESP32-C6",
    9: "ESP32-P4",
    10: "ESP32-C61",
    11: "Unknown"
};
function $43292515e4603796$export$1b2c5013221bfc00(chip) {
    var _a;
    return (_a = $43292515e4603796$var$TARGET_CHIP_NAMES[chip]) !== null && _a !== void 0 ? _a : `ESP target ${chip}`;
}
var $43292515e4603796$export$33b7cd9a756fcbad;
(function(EspLoaderError) {
    EspLoaderError[EspLoaderError["Success"] = 0] = "Success";
    EspLoaderError[EspLoaderError["Fail"] = 1] = "Fail";
    EspLoaderError[EspLoaderError["Timeout"] = 2] = "Timeout";
    EspLoaderError[EspLoaderError["ImageSize"] = 3] = "ImageSize";
    EspLoaderError[EspLoaderError["InvalidMd5"] = 4] = "InvalidMd5";
    EspLoaderError[EspLoaderError["InvalidParam"] = 5] = "InvalidParam";
    EspLoaderError[EspLoaderError["InvalidTarget"] = 6] = "InvalidTarget";
    EspLoaderError[EspLoaderError["UnsupportedChip"] = 7] = "UnsupportedChip";
    EspLoaderError[EspLoaderError["UnsupportedFunc"] = 8] = "UnsupportedFunc";
    EspLoaderError[EspLoaderError["InvalidResponse"] = 9] = "InvalidResponse";
})($43292515e4603796$export$33b7cd9a756fcbad || ($43292515e4603796$export$33b7cd9a756fcbad = {}));
const $43292515e4603796$var$ESP_LOADER_ERROR_NAMES = {
    0: "ESP_LOADER_SUCCESS",
    1: "ESP_LOADER_ERROR_FAIL",
    2: "ESP_LOADER_ERROR_TIMEOUT",
    3: "ESP_LOADER_ERROR_IMAGE_SIZE",
    4: "ESP_LOADER_ERROR_INVALID_MD5",
    5: "ESP_LOADER_ERROR_INVALID_PARAM",
    6: "ESP_LOADER_ERROR_INVALID_TARGET",
    7: "ESP_LOADER_ERROR_UNSUPPORTED_CHIP",
    8: "ESP_LOADER_ERROR_UNSUPPORTED_FUNC",
    9: "ESP_LOADER_ERROR_INVALID_RESPONSE"
};
function $43292515e4603796$export$5b4b8e43a1c3eb87(code) {
    var _a;
    return (_a = $43292515e4603796$var$ESP_LOADER_ERROR_NAMES[code]) !== null && _a !== void 0 ? _a : `ESP_LOADER_ERROR_${code}`;
}
const $43292515e4603796$export$3018f0a16fa89afe = 12;
function $43292515e4603796$export$71fa25b9c7159982(buf) {
    if (buf.byteLength < $43292515e4603796$export$3018f0a16fa89afe) throw new RangeError(`Security info requires ${$43292515e4603796$export$3018f0a16fa89afe} bytes, got ${buf.byteLength}`);
    const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    const flags = view.getUint32(8, true);
    const has = (flag)=>(flags & flag) !== 0;
    return {
        targetChip: view.getUint32(0, true),
        ecoVersion: view.getUint32(4, true),
        secureBootEnabled: has(1 /* SecurityFlag.SecureBootEnabled */ ),
        secureBootAggressiveRevokeEnabled: has(2 /* SecurityFlag.SecureBootAggressiveRevokeEnabled */ ),
        secureDownloadModeEnabled: has(4 /* SecurityFlag.SecureDownloadModeEnabled */ ),
        secureBootRevokedKeys: [
            has(8 /* SecurityFlag.SecureBootRevokedKeys0 */ ),
            has(16 /* SecurityFlag.SecureBootRevokedKeys1 */ ),
            has(32 /* SecurityFlag.SecureBootRevokedKeys2 */ )
        ],
        jtagSoftwareDisabled: has(64 /* SecurityFlag.JtagSoftwareDisabled */ ),
        jtagHardwareDisabled: has(128 /* SecurityFlag.JtagHardwareDisabled */ ),
        usbDisabled: has(256 /* SecurityFlag.UsbDisabled */ ),
        flashEncryptionEnabled: has(512 /* SecurityFlag.FlashEncryptionEnabled */ ),
        dcacheInUartDownloadDisabled: has(1024 /* SecurityFlag.DcacheInUartDownloadDisabled */ ),
        icacheInUartDownloadDisabled: has(2048 /* SecurityFlag.IcacheInUartDownloadDisabled */ )
    };
}


class $271cf31eff24549b$export$693a96d6a3eb63ea extends Error {
    constructor(code, message){
        const name = (0, $43292515e4603796$export$5b4b8e43a1c3eb87)(code);
        super(message ? `${name}: ${message}` : name);
        this.code = code;
        this.name = "FlasherError";
    }
}
function $271cf31eff24549b$export$778e9fcff4a6507d(code, context) {
    if (code !== (0, $43292515e4603796$export$33b7cd9a756fcbad).Success) throw new $271cf31eff24549b$export$693a96d6a3eb63ea(code, context);
}
/**
 * The C entry points, one row per function: TS name -> [C symbol, parameters].
 *
 * This table is the entire binding surface. The parameter names are
 * documentation only — cwrap never sees anything but "number" — but the arity
 * is load-bearing: FlasherExports below is derived from these tuples, so a row
 * with the wrong number of parameters is a compile error at every call site
 * rather than a silently truncated call.
 *
 * Rows are esp_loader_* wherever the call takes only scalars and pointers to
 * buffers. Where upstream takes a cfg struct, the row is the flasher_* wrapper
 * from wasm_port.c that fills it, so that no struct layout is mirrored here —
 * every parameter below is a plain number.
 *
 * Adding a function is one row here plus one name in EXPORTED_FUNCTIONS.
 *
 * The optional third column is the C return type. Most of these return
 * esp_loader_error_t, but not all of them do — esp_loader_deinit() and
 * esp_loader_reset_target() are void, and binding those as "number" yields
 * undefined, which checkResult() then reports as a failure.
 */ const $271cf31eff24549b$var$ASYNC_EXPORTS = {
    initSerial: [
        "esp_loader_init_serial",
        [
            "loader",
            "port"
        ]
    ],
    deinit: [
        "esp_loader_deinit",
        [
            "loader"
        ],
        "void"
    ],
    connect: [
        "flasher_connect",
        [
            "loader"
        ]
    ],
    connectWithStub: [
        "flasher_connect_with_stub",
        [
            "loader"
        ]
    ],
    connectSecureDownloadMode: [
        "flasher_connect_secure_download",
        [
            "loader",
            "flashSize"
        ]
    ],
    getTarget: [
        "esp_loader_get_target",
        [
            "loader"
        ]
    ],
    changeTransmissionRate: [
        "esp_loader_change_transmission_rate",
        [
            "loader",
            "rate"
        ]
    ],
    flashDetectSize: [
        "esp_loader_flash_detect_size",
        [
            "loader",
            "outSize"
        ]
    ],
    flashStart: [
        "flasher_flash_start",
        [
            "loader",
            "offset",
            "imageSize",
            "blockSize",
            "skipVerify"
        ]
    ],
    flashWrite: [
        "flasher_flash_write",
        [
            "loader",
            "payload",
            "size"
        ]
    ],
    flashFinish: [
        "flasher_flash_finish",
        [
            "loader"
        ]
    ],
    flashDeflateStart: [
        "flasher_flash_deflate_start",
        [
            "loader",
            "offset",
            "imageSize",
            "compressedSize",
            "blockSize"
        ]
    ],
    flashDeflateWrite: [
        "flasher_flash_deflate_write",
        [
            "loader",
            "payload",
            "size"
        ]
    ],
    flashDeflateFinish: [
        "flasher_flash_deflate_finish",
        [
            "loader"
        ]
    ],
    flashErase: [
        "esp_loader_flash_erase",
        [
            "loader"
        ]
    ],
    flashEraseRegion: [
        "esp_loader_flash_erase_region",
        [
            "loader",
            "offset",
            "size"
        ]
    ],
    flashRead: [
        "esp_loader_flash_read",
        [
            "loader",
            "buf",
            "address",
            "length"
        ]
    ],
    flashVerifyKnownMd5: [
        "esp_loader_flash_verify_known_md5",
        [
            "loader",
            "address",
            "size",
            "md5"
        ]
    ],
    memStart: [
        "flasher_mem_start",
        [
            "loader",
            "offset",
            "size",
            "blockSize"
        ]
    ],
    memWrite: [
        "flasher_mem_write",
        [
            "loader",
            "payload",
            "size"
        ]
    ],
    memFinish: [
        "flasher_mem_finish",
        [
            "loader",
            "entrypoint"
        ]
    ],
    readMac: [
        "esp_loader_read_mac",
        [
            "loader",
            "mac"
        ]
    ],
    writeRegister: [
        "esp_loader_write_register",
        [
            "loader",
            "address",
            "value"
        ]
    ],
    readRegister: [
        "esp_loader_read_register",
        [
            "loader",
            "address",
            "outValue"
        ]
    ],
    getSecurityInfo: [
        "flasher_get_security_info",
        [
            "loader",
            "outInfo"
        ]
    ],
    resetTarget: [
        "esp_loader_reset_target",
        [
            "loader"
        ],
        "void"
    ]
};
/**
 * Non-suspending helpers from wasm_port.c. The third column is the C return
 * type, which unlike the esp_loader_* rows is not always an error code.
 */ const $271cf31eff24549b$var$SYNC_EXPORTS = {
    portNew: [
        "flasher_port_new",
        [],
        "number"
    ],
    portDelete: [
        "flasher_port_delete",
        [
            "port"
        ],
        "void"
    ],
    sessionNew: [
        "flasher_session_new",
        [],
        "number"
    ],
    sessionDelete: [
        "flasher_session_delete",
        [
            "loader"
        ],
        "void"
    ]
};
/** How long a single flasher call may run before it is reported as stalled. */ const $271cf31eff24549b$var$STALL_REPORT_INTERVAL_MS = 10000;
function $271cf31eff24549b$export$a285944fa6474cfc(module, what) {
    module.__aborted = true;
    const waiters = module.__abortWaiters;
    module.__abortWaiters = new Set();
    if (waiters) {
        const error = new $271cf31eff24549b$export$693a96d6a3eb63ea((0, $43292515e4603796$export$33b7cd9a756fcbad).Fail, `WASM module aborted: ${String(what)}`);
        waiters.forEach((reject)=>reject(error));
    }
}
/**
 * Wrap an exported function and queue it behind any call already in flight.
 *
 * Still required, and for the same reason as in bindings.ts: ASYNCIFY supports a
 * single suspended call per module instance. Allocating per-device state does
 * not change that — two devices still need two Modules until the build moves to
 * JSPI (review Follow-up B).
 * @param module
 * @param name
 * @param argTypes
 * @param returnType cwrap return type, or null for a void function.
 */ function $271cf31eff24549b$var$wrap(module, name, argTypes, returnType) {
    const fn = module.cwrap(name, returnType, argTypes, {
        async: true
    });
    return (...args)=>{
        var _a;
        const run = async ()=>{
            var _a;
            if (module.__aborted) throw new $271cf31eff24549b$export$693a96d6a3eb63ea((0, $43292515e4603796$export$33b7cd9a756fcbad).Fail, `${name}: WASM module aborted, reconnect to recreate it`);
            let rejectOnAbort = ()=>undefined;
            const abortedBeforeDone = new Promise((_resolve, reject)=>{
                rejectOnAbort = reject;
            });
            const waiters = (_a = module.__abortWaiters) !== null && _a !== void 0 ? _a : new Set();
            module.__abortWaiters = waiters;
            waiters.add(rejectOnAbort);
            const startedAt = Date.now();
            const stallReporter = setInterval(()=>{
                var _a;
                (_a = module.__log) === null || _a === void 0 || _a.call(module, `[W] ${name} still running after ${Math.round((Date.now() - startedAt) / 1000)}s`);
            }, $271cf31eff24549b$var$STALL_REPORT_INTERVAL_MS);
            try {
                return await Promise.race([
                    fn(...args),
                    abortedBeforeDone
                ]);
            } finally{
                clearInterval(stallReporter);
                waiters.delete(rejectOnAbort);
            }
        };
        const queued = ((_a = module.__queue) !== null && _a !== void 0 ? _a : Promise.resolve()).then(run, run);
        module.__queue = queued.then(()=>undefined, ()=>undefined);
        return queued;
    };
}
/**
 * Bind a synchronous export. These never touch the serial link, so they must not
 * be queued — queueing them would deadlock any caller that needs a size or a
 * port pointer in order to issue the queued call it is waiting behind.
 * @param module
 * @param name
 * @param argTypes
 * @param returnType cwrap return type, or null for a void function.
 */ function $271cf31eff24549b$var$wrapSync(module, name, argTypes, returnType) {
    return module.cwrap(name, returnType, argTypes);
}
function $271cf31eff24549b$export$e9160544aff1188f(module) {
    const bound = {};
    for (const [key, [symbol, params, returnType]] of Object.entries($271cf31eff24549b$var$ASYNC_EXPORTS))bound[key] = $271cf31eff24549b$var$wrap(module, symbol, params.map(()=>"number"), returnType === "void" ? null : "number");
    for (const [key, [symbol, params, returnType]] of Object.entries($271cf31eff24549b$var$SYNC_EXPORTS))bound[key] = $271cf31eff24549b$var$wrapSync(module, symbol, params.map(()=>"number"), returnType === "void" ? null : "number");
    const raw = bound;
    return {
        ...raw,
        flashStart: (loader, config)=>raw.flashStart(loader, config.offset, config.imageSize, config.blockSize, config.skipVerify ? 1 : 0),
        flashDeflateStart: (loader, config)=>raw.flashDeflateStart(loader, config.offset, config.imageSize, config.compressedSize, config.blockSize),
        memStart: (loader, config)=>raw.memStart(loader, config.offset, config.size, config.blockSize)
    };
}
class $271cf31eff24549b$export$ff1371a83ec25792 {
    constructor(module){
        this.module = module;
        this.payload = 0;
        this.payloadSize = 0;
        this.freed = false;
        this.u32 = module._malloc(4);
    }
    /**
     * Reusable payload buffer, grown on demand.
     * @param size
     */ payloadBuffer(size) {
        if (this.freed) throw new $271cf31eff24549b$export$693a96d6a3eb63ea((0, $43292515e4603796$export$33b7cd9a756fcbad).Fail, "scratch buffer used after release");
        if (size > this.payloadSize) {
            if (this.payload) this.module._free(this.payload);
            this.payload = this.module._malloc(size);
            this.payloadSize = size;
        }
        return this.payload;
    }
    /** Idempotent: u32 is readonly, so a second call would double-free it. */ free() {
        if (this.freed) return;
        this.freed = true;
        for (const ptr of [
            this.u32,
            this.payload
        ])if (ptr) this.module._free(ptr);
        this.payload = 0;
        this.payloadSize = 0;
    }
}
function $271cf31eff24549b$export$b839db9a5671a324(esp) {
    var _a;
    return (_a = esp.module) === null || _a === void 0 ? void 0 : _a.__log;
}
function $271cf31eff24549b$export$55427e926be628d4(esp) {
    const internal = esp;
    if (internal.released) throw new $271cf31eff24549b$export$693a96d6a3eb63ea((0, $43292515e4603796$export$33b7cd9a756fcbad).Fail, "device has been released");
    return internal;
}


/**
 * Module + port lifecycle for the thin bindings (bindings.ts / wasm_port.c).
 *
 * Two things differ from loader.ts:
 *
 *  1. No module singleton. One Module per device is what actually gives multiple
 *     devices under Asyncify (review #1 / Follow-up A); the compiled factory is
 *     still cached, since only instantiation needs to be per-device.
 *  2. The RX buffer has a single owner — RxQueue — instead of being a Uint8Array
 *     the transport reallocates and the WASM port slices (review #5, #5a). It is
 *     also the thing that makes an event-driven rxWait possible (review #4b):
 *     waiters are resolved by push(), never by a timer.
 */ 
let $2c7e92a0475ae2ce$var$moduleFactory = null;

function $2c7e92a0475ae2ce$export$3b4dfa6141b8a9bf() {
    try {
        return new URL((parcelRequire("cNTzK"))).href;
    } catch  {
        return "./wasm/esp_flasher.wasm";
    }
}

async function $2c7e92a0475ae2ce$var$importModuleFactory() {
    if ($2c7e92a0475ae2ce$var$moduleFactory) return $2c7e92a0475ae2ce$var$moduleFactory;
    const mod = await Promise.resolve((parcelRequire("b44km")));
    const factory = mod.default;
    if (typeof factory !== "function") throw new Error("Failed to load createEspFlasherModule from wasm/esp_flasher.js");
    $2c7e92a0475ae2ce$var$moduleFactory = factory;
    return factory;
}
async function $2c7e92a0475ae2ce$export$b035693a0cf46201(options = {}) {
    var _a, _b;
    const factory = (_a = options.factory) !== null && _a !== void 0 ? _a : await $2c7e92a0475ae2ce$var$importModuleFactory();
    const wasmUrl = (_b = options.wasmUrl) !== null && _b !== void 0 ? _b : $2c7e92a0475ae2ce$export$3b4dfa6141b8a9bf();
    let created = null;
    const instance = await factory({
        locateFile: (path)=>path.endsWith(".wasm") ? wasmUrl : path,
        print: (text)=>{
            var _a;
            return (_a = options.log) === null || _a === void 0 ? void 0 : _a.call(options, text);
        },
        printErr: (text)=>{
            var _a;
            return (_a = options.log) === null || _a === void 0 ? void 0 : _a.call(options, text);
        },
        // An aborted Emscripten runtime stays broken forever, so fail the calls
        // waiting on it and let the caller build a fresh instance.
        onAbort: (what)=>{
            var _a;
            if (created) (0, $271cf31eff24549b$export$a285944fa6474cfc)(created, what);
            (_a = options.log) === null || _a === void 0 || _a.call(options, `[E] WASM module aborted: ${String(what)}`);
        }
    });
    created = instance;
    instance.__ports = new Map();
    if (options.log) instance.__log = options.log;
    return instance;
}
function $2c7e92a0475ae2ce$export$33a08e2ce2a2e296() {
    $2c7e92a0475ae2ce$var$moduleFactory = null;
}
class $2c7e92a0475ae2ce$export$175ba042b2d4c06b {
    constructor(initialCapacity = 65536){
        this.head = 0;
        this.tail = 0;
        this.waiter = null;
        this.buf = new Uint8Array(initialCapacity);
    }
    available() {
        return this.tail - this.head;
    }
    push(chunk) {
        if (chunk.length === 0) return;
        this.ensureRoom(chunk.length);
        this.buf.set(chunk, this.tail);
        this.tail += chunk.length;
        // Event-driven: this is the only thing that completes a wait (review #4b).
        const waiter = this.waiter;
        if (waiter && this.available() >= waiter.need) {
            this.waiter = null;
            clearTimeout(waiter.timer);
            waiter.resolve(true);
        }
    }
    /**
     * Copy `size` bytes into the module heap at `ptr` and consume them.
     * @param heap
     * @param ptr
     * @param size
     */ readInto(heap, ptr, size) {
        if (this.available() < size) throw new Error(`RxQueue.readInto: asked for ${size}, have ${this.available()}`);
        heap.set(this.buf.subarray(this.head, this.head + size), ptr);
        this.head += size;
        if (this.head === this.tail) {
            this.head = 0;
            this.tail = 0;
        }
    }
    clear() {
        this.head = 0;
        this.tail = 0;
    // A pending waiter can never be satisfied from a cleared queue, but the
    // caller is still inside a timed read; let its own timeout settle it.
    }
    /**
     * Resolve true once `size` bytes are readable, false at timeout.
     * @param size
     * @param timeoutMs
     */ wait(size, timeoutMs) {
        if (this.available() >= size) return Promise.resolve(true);
        if (this.waiter) // The WASM side is strictly sequential; a second waiter means a bug in the
        // call queue rather than a case to support.
        return Promise.reject(new Error("RxQueue.wait: a wait is already pending"));
        return new Promise((resolve)=>{
            const timer = setTimeout(()=>{
                this.waiter = null;
                resolve(false);
            }, timeoutMs);
            this.waiter = {
                need: size,
                resolve: resolve,
                timer: timer
            };
        });
    }
    ensureRoom(extra) {
        if (this.tail + extra <= this.buf.length) return;
        const pending = this.available();
        // Compact first; only grow when compaction is not enough.
        if (pending + extra <= this.buf.length) this.buf.copyWithin(0, this.head, this.tail);
        else {
            let capacity = this.buf.length * 2;
            while(capacity < pending + extra)capacity *= 2;
            const next = new Uint8Array(capacity);
            next.set(this.buf.subarray(this.head, this.tail));
            this.buf = next;
        }
        this.head = 0;
        this.tail = pending;
    }
}
function $2c7e92a0475ae2ce$export$b90c8dcaf968e2e5(module, exports, transport) {
    var _a;
    const port = exports.portNew();
    if (!port) throw new Error("flasher_port_new() returned NULL");
    const rx = new $2c7e92a0475ae2ce$export$175ba042b2d4c06b();
    // RxQueue becomes the transport's single RX consumer for the session, so an
    // internal clearRx() (baud change, hard reset) reaches this queue.
    transport.setRxSink(rx);
    const binding = {
        transport: transport,
        rxAvailable: ()=>rx.available(),
        rxRead: (ptr, size)=>rx.readInto(module.HEAPU8, ptr, size),
        rxClear: ()=>rx.clear(),
        rxWait: (size, timeoutMs)=>rx.wait(size, timeoutMs)
    };
    (_a = module.__ports) === null || _a === void 0 || _a.set(port, binding);
    return {
        port: port,
        rx: rx,
        detach: ()=>{
            var _a;
            (_a = module.__ports) === null || _a === void 0 || _a.delete(port);
            transport.setRxSink(null);
            exports.portDelete(port);
        }
    };
}


/** ROM download baud. Every connect starts here regardless of the final rate. */ const $a375698d89af289b$var$ROM_BAUDRATE = 115200;
async function $a375698d89af289b$export$2c36b955a9e42c81(options) {
    const { transport: transport, baudrate: baudrate, openTransport: openTransport = true, stub: stub = true, secureDownloadMode: secureDownloadMode, log: log } = options;
    // One module per device: ASYNCIFY suspends one call per instance.
    const module = await (0, $2c7e92a0475ae2ce$export$b035693a0cf46201)({
        wasmUrl: options.wasmUrl,
        factory: options.factory,
        log: log
    });
    const exports = (0, $271cf31eff24549b$export$e9160544aff1188f)(module);
    if (openTransport && !transport.device.readable) await transport.open($a375698d89af289b$var$ROM_BAUDRATE);
    if (transport.baudrate !== $a375698d89af289b$var$ROM_BAUDRATE) {
        log === null || log === void 0 || log(`Resetting transport to ${$a375698d89af289b$var$ROM_BAUDRATE} baud before connect...`);
        await transport.reconfigureBaud($a375698d89af289b$var$ROM_BAUDRATE);
    }
    const attached = (0, $2c7e92a0475ae2ce$export$b90c8dcaf968e2e5)(module, exports, transport);
    const loader = exports.sessionNew();
    if (!loader) {
        attached.detach();
        throw new (0, $271cf31eff24549b$export$693a96d6a3eb63ea)((0, $43292515e4603796$export$33b7cd9a756fcbad).Fail, "flasher_session_new() returned NULL");
    }
    const scratch = new (0, $271cf31eff24549b$export$ff1371a83ec25792)(module);
    const esp = {
        transport: transport,
        module: module,
        exports: exports,
        scratch: scratch,
        loader: loader,
        port: attached.port,
        connectionMode: "rom",
        released: false,
        release () {
            if (esp.released) return;
            esp.released = true;
            scratch.free();
            exports.sessionDelete(loader);
            attached.detach();
        }
    };
    try {
        (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.initSerial(loader, attached.port), "esp_loader_init_serial");
        if (secureDownloadMode) {
            log === null || log === void 0 || log("Connecting in secure download mode...");
            (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.connectSecureDownloadMode(loader, secureDownloadMode.flashSize), "esp_loader_connect_secure_download_mode");
            esp.connectionMode = "secure-download";
        } else if (stub) {
            log === null || log === void 0 || log("Connecting and uploading stub...");
            (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.connectWithStub(loader), "esp_loader_connect_with_stub");
            esp.connectionMode = "stub";
        } else {
            log === null || log === void 0 || log("Connecting in ROM mode...");
            (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.connect(loader), "esp_loader_connect");
            esp.connectionMode = "rom";
        }
        if (baudrate && baudrate !== $a375698d89af289b$var$ROM_BAUDRATE) {
            log === null || log === void 0 || log(`Changing baud rate to ${baudrate}...`);
            (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.changeTransmissionRate(loader, baudrate), "esp_loader_change_transmission_rate");
        }
    } catch (error) {
        esp.release();
        throw error;
    }
    return esp;
}
async function $a375698d89af289b$export$4f830d9f134b3b5e(esp) {
    const internal = esp;
    if (internal.released) return;
    const s = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    try {
        await s.exports.deinit(s.loader);
    } finally{
        s.release();
    }
}



async function $b654cc069d2722ba$export$e8b5929a2a32419b(esp) {
    const { module: module, exports: exports, scratch: scratch, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashDetectSize(loader, scratch.u32), "detectFlashSize");
    return module.getValue(scratch.u32, "i32") >>> 0;
}


//#region src/zlib/trees.mjs
var $4be890f3fd768985$var$Z_FIXED$1 = 4;
var $4be890f3fd768985$var$Z_BINARY = 0;
var $4be890f3fd768985$var$Z_TEXT = 1;
var $4be890f3fd768985$var$Z_UNKNOWN = 2;
function $4be890f3fd768985$var$zero$1(buf) {
    let len = buf.length;
    while(--len >= 0)buf[len] = 0;
}
var $4be890f3fd768985$var$STORED_BLOCK = 0;
var $4be890f3fd768985$var$STATIC_TREES = 1;
var $4be890f3fd768985$var$DYN_TREES = 2;
var $4be890f3fd768985$var$LENGTH_CODES = 29;
var $4be890f3fd768985$var$LITERALS = 256;
var $4be890f3fd768985$var$L_CODES = 286;
var $4be890f3fd768985$var$D_CODES = 30;
var $4be890f3fd768985$var$BL_CODES = 19;
var $4be890f3fd768985$var$HEAP_SIZE$1 = 573;
var $4be890f3fd768985$var$MAX_BITS = 15;
var $4be890f3fd768985$var$Buf_size = 16;
var $4be890f3fd768985$var$MAX_BL_BITS = 7;
var $4be890f3fd768985$var$END_BLOCK = 256;
var $4be890f3fd768985$var$REP_3_6 = 16;
var $4be890f3fd768985$var$REPZ_3_10 = 17;
var $4be890f3fd768985$var$REPZ_11_138 = 18;
var $4be890f3fd768985$var$extra_lbits = new Uint8Array([
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    2,
    2,
    2,
    2,
    3,
    3,
    3,
    3,
    4,
    4,
    4,
    4,
    5,
    5,
    5,
    5,
    0
]);
var $4be890f3fd768985$var$extra_dbits = new Uint8Array([
    0,
    0,
    0,
    0,
    1,
    1,
    2,
    2,
    3,
    3,
    4,
    4,
    5,
    5,
    6,
    6,
    7,
    7,
    8,
    8,
    9,
    9,
    10,
    10,
    11,
    11,
    12,
    12,
    13,
    13
]);
var $4be890f3fd768985$var$extra_blbits = new Uint8Array([
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    2,
    3,
    7
]);
var $4be890f3fd768985$var$bl_order = new Uint8Array([
    16,
    17,
    18,
    0,
    8,
    7,
    9,
    6,
    10,
    5,
    11,
    4,
    12,
    3,
    13,
    2,
    14,
    1,
    15
]);
var $4be890f3fd768985$var$DIST_CODE_LEN = 512;
var $4be890f3fd768985$var$static_ltree = new Array(576);
$4be890f3fd768985$var$zero$1($4be890f3fd768985$var$static_ltree);
var $4be890f3fd768985$var$static_dtree = new Array($4be890f3fd768985$var$D_CODES * 2);
$4be890f3fd768985$var$zero$1($4be890f3fd768985$var$static_dtree);
var $4be890f3fd768985$var$_dist_code = new Array($4be890f3fd768985$var$DIST_CODE_LEN);
$4be890f3fd768985$var$zero$1($4be890f3fd768985$var$_dist_code);
var $4be890f3fd768985$var$_length_code = new Array(256);
$4be890f3fd768985$var$zero$1($4be890f3fd768985$var$_length_code);
var $4be890f3fd768985$var$base_length = new Array($4be890f3fd768985$var$LENGTH_CODES);
$4be890f3fd768985$var$zero$1($4be890f3fd768985$var$base_length);
var $4be890f3fd768985$var$base_dist = new Array($4be890f3fd768985$var$D_CODES);
$4be890f3fd768985$var$zero$1($4be890f3fd768985$var$base_dist);
var $4be890f3fd768985$var$StaticTreeDesc = class {
    constructor(static_tree, extra_bits, extra_base, elems, max_length){
        this.static_tree = static_tree;
        this.extra_bits = extra_bits;
        this.extra_base = extra_base;
        this.elems = elems;
        this.max_length = max_length;
        this.has_stree = static_tree && static_tree.length;
    }
};
var $4be890f3fd768985$var$static_l_desc;
var $4be890f3fd768985$var$static_d_desc;
var $4be890f3fd768985$var$static_bl_desc;
var $4be890f3fd768985$var$TreeDesc = class {
    constructor(dyn_tree, stat_desc){
        this.dyn_tree = dyn_tree;
        this.max_code = 0;
        this.stat_desc = stat_desc;
    }
};
var $4be890f3fd768985$var$d_code = (dist)=>{
    return dist < 256 ? $4be890f3fd768985$var$_dist_code[dist] : $4be890f3fd768985$var$_dist_code[256 + (dist >>> 7)];
};
var $4be890f3fd768985$var$put_short = (s, w)=>{
    s.pending_buf[s.pending++] = w & 255;
    s.pending_buf[s.pending++] = w >>> 8 & 255;
};
var $4be890f3fd768985$var$send_bits = (s, value, length)=>{
    if (s.bi_valid > $4be890f3fd768985$var$Buf_size - length) {
        s.bi_buf |= value << s.bi_valid & 65535;
        $4be890f3fd768985$var$put_short(s, s.bi_buf);
        s.bi_buf = value >> $4be890f3fd768985$var$Buf_size - s.bi_valid;
        s.bi_valid += length - $4be890f3fd768985$var$Buf_size;
    } else {
        s.bi_buf |= value << s.bi_valid & 65535;
        s.bi_valid += length;
    }
};
var $4be890f3fd768985$var$send_code = (s, c, tree)=>{
    $4be890f3fd768985$var$send_bits(s, tree[c * 2], tree[c * 2 + 1]);
};
var $4be890f3fd768985$var$bi_reverse = (code, len)=>{
    let res = 0;
    do {
        res |= code & 1;
        code >>>= 1;
        res <<= 1;
    }while (--len > 0);
    return res >>> 1;
};
var $4be890f3fd768985$var$bi_flush = (s)=>{
    if (s.bi_valid === 16) {
        $4be890f3fd768985$var$put_short(s, s.bi_buf);
        s.bi_buf = 0;
        s.bi_valid = 0;
    } else if (s.bi_valid >= 8) {
        s.pending_buf[s.pending++] = s.bi_buf & 255;
        s.bi_buf >>= 8;
        s.bi_valid -= 8;
    }
};
var $4be890f3fd768985$var$gen_bitlen = (s, desc)=>{
    const tree = desc.dyn_tree;
    const max_code = desc.max_code;
    const stree = desc.stat_desc.static_tree;
    const has_stree = desc.stat_desc.has_stree;
    const extra = desc.stat_desc.extra_bits;
    const base = desc.stat_desc.extra_base;
    const max_length = desc.stat_desc.max_length;
    let h;
    let n, m;
    let bits;
    let xbits;
    let f;
    let overflow = 0;
    for(bits = 0; bits <= $4be890f3fd768985$var$MAX_BITS; bits++)s.bl_count[bits] = 0;
    tree[s.heap[s.heap_max] * 2 + 1] = 0;
    for(h = s.heap_max + 1; h < $4be890f3fd768985$var$HEAP_SIZE$1; h++){
        n = s.heap[h];
        bits = tree[tree[n * 2 + 1] * 2 + 1] + 1;
        if (bits > max_length) {
            bits = max_length;
            overflow++;
        }
        tree[n * 2 + 1] = bits;
        if (n > max_code) continue;
        s.bl_count[bits]++;
        xbits = 0;
        if (n >= base) xbits = extra[n - base];
        f = tree[n * 2];
        s.opt_len += f * (bits + xbits);
        if (has_stree) s.static_len += f * (stree[n * 2 + 1] + xbits);
    }
    if (overflow === 0) return;
    do {
        bits = max_length - 1;
        while(s.bl_count[bits] === 0)bits--;
        s.bl_count[bits]--;
        s.bl_count[bits + 1] += 2;
        s.bl_count[max_length]--;
        overflow -= 2;
    }while (overflow > 0);
    for(bits = max_length; bits !== 0; bits--){
        n = s.bl_count[bits];
        while(n !== 0){
            m = s.heap[--h];
            if (m > max_code) continue;
            if (tree[m * 2 + 1] !== bits) {
                s.opt_len += (bits - tree[m * 2 + 1]) * tree[m * 2];
                tree[m * 2 + 1] = bits;
            }
            n--;
        }
    }
};
var $4be890f3fd768985$var$gen_codes = (tree, max_code, bl_count)=>{
    const next_code = new Array(16);
    let code = 0;
    let bits;
    let n;
    for(bits = 1; bits <= $4be890f3fd768985$var$MAX_BITS; bits++){
        code = code + bl_count[bits - 1] << 1;
        next_code[bits] = code;
    }
    for(n = 0; n <= max_code; n++){
        let len = tree[n * 2 + 1];
        if (len === 0) continue;
        tree[n * 2] = $4be890f3fd768985$var$bi_reverse(next_code[len]++, len);
    }
};
var $4be890f3fd768985$var$tr_static_init = ()=>{
    let n;
    let bits;
    let length;
    let code;
    let dist;
    const bl_count = new Array(16);
    length = 0;
    for(code = 0; code < $4be890f3fd768985$var$LENGTH_CODES - 1; code++){
        $4be890f3fd768985$var$base_length[code] = length;
        for(n = 0; n < 1 << $4be890f3fd768985$var$extra_lbits[code]; n++)$4be890f3fd768985$var$_length_code[length++] = code;
    }
    $4be890f3fd768985$var$_length_code[length - 1] = code;
    dist = 0;
    for(code = 0; code < 16; code++){
        $4be890f3fd768985$var$base_dist[code] = dist;
        for(n = 0; n < 1 << $4be890f3fd768985$var$extra_dbits[code]; n++)$4be890f3fd768985$var$_dist_code[dist++] = code;
    }
    dist >>= 7;
    for(; code < $4be890f3fd768985$var$D_CODES; code++){
        $4be890f3fd768985$var$base_dist[code] = dist << 7;
        for(n = 0; n < 1 << $4be890f3fd768985$var$extra_dbits[code] - 7; n++)$4be890f3fd768985$var$_dist_code[256 + dist++] = code;
    }
    for(bits = 0; bits <= $4be890f3fd768985$var$MAX_BITS; bits++)bl_count[bits] = 0;
    n = 0;
    while(n <= 143){
        $4be890f3fd768985$var$static_ltree[n * 2 + 1] = 8;
        n++;
        bl_count[8]++;
    }
    while(n <= 255){
        $4be890f3fd768985$var$static_ltree[n * 2 + 1] = 9;
        n++;
        bl_count[9]++;
    }
    while(n <= 279){
        $4be890f3fd768985$var$static_ltree[n * 2 + 1] = 7;
        n++;
        bl_count[7]++;
    }
    while(n <= 287){
        $4be890f3fd768985$var$static_ltree[n * 2 + 1] = 8;
        n++;
        bl_count[8]++;
    }
    $4be890f3fd768985$var$gen_codes($4be890f3fd768985$var$static_ltree, 287, bl_count);
    for(n = 0; n < $4be890f3fd768985$var$D_CODES; n++){
        $4be890f3fd768985$var$static_dtree[n * 2 + 1] = 5;
        $4be890f3fd768985$var$static_dtree[n * 2] = $4be890f3fd768985$var$bi_reverse(n, 5);
    }
    $4be890f3fd768985$var$static_l_desc = new $4be890f3fd768985$var$StaticTreeDesc($4be890f3fd768985$var$static_ltree, $4be890f3fd768985$var$extra_lbits, 257, $4be890f3fd768985$var$L_CODES, $4be890f3fd768985$var$MAX_BITS);
    $4be890f3fd768985$var$static_d_desc = new $4be890f3fd768985$var$StaticTreeDesc($4be890f3fd768985$var$static_dtree, $4be890f3fd768985$var$extra_dbits, 0, $4be890f3fd768985$var$D_CODES, $4be890f3fd768985$var$MAX_BITS);
    $4be890f3fd768985$var$static_bl_desc = new $4be890f3fd768985$var$StaticTreeDesc(new Array(0), $4be890f3fd768985$var$extra_blbits, 0, $4be890f3fd768985$var$BL_CODES, $4be890f3fd768985$var$MAX_BL_BITS);
};
var $4be890f3fd768985$var$init_block = (s)=>{
    let n;
    for(n = 0; n < $4be890f3fd768985$var$L_CODES; n++)s.dyn_ltree[n * 2] = 0;
    for(n = 0; n < $4be890f3fd768985$var$D_CODES; n++)s.dyn_dtree[n * 2] = 0;
    for(n = 0; n < $4be890f3fd768985$var$BL_CODES; n++)s.bl_tree[n * 2] = 0;
    s.dyn_ltree[$4be890f3fd768985$var$END_BLOCK * 2] = 1;
    s.opt_len = s.static_len = 0;
    s.sym_next = s.matches = 0;
};
var $4be890f3fd768985$var$bi_windup = (s)=>{
    if (s.bi_valid > 8) $4be890f3fd768985$var$put_short(s, s.bi_buf);
    else if (s.bi_valid > 0) s.pending_buf[s.pending++] = s.bi_buf;
    s.bi_buf = 0;
    s.bi_valid = 0;
};
var $4be890f3fd768985$var$smaller = (tree, n, m, depth)=>{
    const _n2 = n * 2;
    const _m2 = m * 2;
    return tree[_n2] < tree[_m2] || tree[_n2] === tree[_m2] && depth[n] <= depth[m];
};
var $4be890f3fd768985$var$pqdownheap = (s, tree, k)=>{
    const v = s.heap[k];
    let j = k << 1;
    while(j <= s.heap_len){
        if (j < s.heap_len && $4be890f3fd768985$var$smaller(tree, s.heap[j + 1], s.heap[j], s.depth)) j++;
        if ($4be890f3fd768985$var$smaller(tree, v, s.heap[j], s.depth)) break;
        s.heap[k] = s.heap[j];
        k = j;
        j <<= 1;
    }
    s.heap[k] = v;
};
var $4be890f3fd768985$var$compress_block = (s, ltree, dtree)=>{
    let dist;
    let lc;
    let sx = 0;
    let code;
    let extra;
    if (s.sym_next !== 0) do {
        dist = s.pending_buf[s.sym_buf + sx++] & 255;
        dist += (s.pending_buf[s.sym_buf + sx++] & 255) << 8;
        lc = s.pending_buf[s.sym_buf + sx++];
        if (dist === 0) $4be890f3fd768985$var$send_code(s, lc, ltree);
        else {
            code = $4be890f3fd768985$var$_length_code[lc];
            $4be890f3fd768985$var$send_code(s, code + $4be890f3fd768985$var$LITERALS + 1, ltree);
            extra = $4be890f3fd768985$var$extra_lbits[code];
            if (extra !== 0) {
                lc -= $4be890f3fd768985$var$base_length[code];
                $4be890f3fd768985$var$send_bits(s, lc, extra);
            }
            dist--;
            code = $4be890f3fd768985$var$d_code(dist);
            $4be890f3fd768985$var$send_code(s, code, dtree);
            extra = $4be890f3fd768985$var$extra_dbits[code];
            if (extra !== 0) {
                dist -= $4be890f3fd768985$var$base_dist[code];
                $4be890f3fd768985$var$send_bits(s, dist, extra);
            }
        }
    }while (sx < s.sym_next);
    $4be890f3fd768985$var$send_code(s, $4be890f3fd768985$var$END_BLOCK, ltree);
};
var $4be890f3fd768985$var$build_tree = (s, desc)=>{
    const tree = desc.dyn_tree;
    const stree = desc.stat_desc.static_tree;
    const has_stree = desc.stat_desc.has_stree;
    const elems = desc.stat_desc.elems;
    let n, m;
    let max_code = -1;
    let node;
    s.heap_len = 0;
    s.heap_max = $4be890f3fd768985$var$HEAP_SIZE$1;
    for(n = 0; n < elems; n++)if (tree[n * 2] !== 0) {
        s.heap[++s.heap_len] = max_code = n;
        s.depth[n] = 0;
    } else tree[n * 2 + 1] = 0;
    while(s.heap_len < 2){
        node = s.heap[++s.heap_len] = max_code < 2 ? ++max_code : 0;
        tree[node * 2] = 1;
        s.depth[node] = 0;
        s.opt_len--;
        if (has_stree) s.static_len -= stree[node * 2 + 1];
    }
    desc.max_code = max_code;
    for(n = s.heap_len >> 1; n >= 1; n--)$4be890f3fd768985$var$pqdownheap(s, tree, n);
    node = elems;
    do {
        /*** pqremove ***/ n = s.heap[1];
        s.heap[1] = s.heap[s.heap_len--];
        $4be890f3fd768985$var$pqdownheap(s, tree, 1);
        m = s.heap[1];
        s.heap[--s.heap_max] = n;
        s.heap[--s.heap_max] = m;
        tree[node * 2] = tree[n * 2] + tree[m * 2];
        s.depth[node] = (s.depth[n] >= s.depth[m] ? s.depth[n] : s.depth[m]) + 1;
        tree[n * 2 + 1] = tree[m * 2 + 1] = node;
        s.heap[1] = node++;
        $4be890f3fd768985$var$pqdownheap(s, tree, 1);
    }while (s.heap_len >= 2);
    s.heap[--s.heap_max] = s.heap[1];
    $4be890f3fd768985$var$gen_bitlen(s, desc);
    $4be890f3fd768985$var$gen_codes(tree, max_code, s.bl_count);
};
var $4be890f3fd768985$var$scan_tree = (s, tree, max_code)=>{
    let n;
    let prevlen = -1;
    let curlen;
    let nextlen = tree[1];
    let count = 0;
    let max_count = 7;
    let min_count = 4;
    if (nextlen === 0) {
        max_count = 138;
        min_count = 3;
    }
    tree[(max_code + 1) * 2 + 1] = 65535;
    for(n = 0; n <= max_code; n++){
        curlen = nextlen;
        nextlen = tree[(n + 1) * 2 + 1];
        if (++count < max_count && curlen === nextlen) continue;
        else if (count < min_count) s.bl_tree[curlen * 2] += count;
        else if (curlen !== 0) {
            if (curlen !== prevlen) s.bl_tree[curlen * 2]++;
            s.bl_tree[$4be890f3fd768985$var$REP_3_6 * 2]++;
        } else if (count <= 10) s.bl_tree[$4be890f3fd768985$var$REPZ_3_10 * 2]++;
        else s.bl_tree[$4be890f3fd768985$var$REPZ_11_138 * 2]++;
        count = 0;
        prevlen = curlen;
        if (nextlen === 0) {
            max_count = 138;
            min_count = 3;
        } else if (curlen === nextlen) {
            max_count = 6;
            min_count = 3;
        } else {
            max_count = 7;
            min_count = 4;
        }
    }
};
var $4be890f3fd768985$var$send_tree = (s, tree, max_code)=>{
    let n;
    let prevlen = -1;
    let curlen;
    let nextlen = tree[1];
    let count = 0;
    let max_count = 7;
    let min_count = 4;
    if (nextlen === 0) {
        max_count = 138;
        min_count = 3;
    }
    for(n = 0; n <= max_code; n++){
        curlen = nextlen;
        nextlen = tree[(n + 1) * 2 + 1];
        if (++count < max_count && curlen === nextlen) continue;
        else if (count < min_count) do $4be890f3fd768985$var$send_code(s, curlen, s.bl_tree);
        while (--count !== 0);
        else if (curlen !== 0) {
            if (curlen !== prevlen) {
                $4be890f3fd768985$var$send_code(s, curlen, s.bl_tree);
                count--;
            }
            $4be890f3fd768985$var$send_code(s, $4be890f3fd768985$var$REP_3_6, s.bl_tree);
            $4be890f3fd768985$var$send_bits(s, count - 3, 2);
        } else if (count <= 10) {
            $4be890f3fd768985$var$send_code(s, $4be890f3fd768985$var$REPZ_3_10, s.bl_tree);
            $4be890f3fd768985$var$send_bits(s, count - 3, 3);
        } else {
            $4be890f3fd768985$var$send_code(s, $4be890f3fd768985$var$REPZ_11_138, s.bl_tree);
            $4be890f3fd768985$var$send_bits(s, count - 11, 7);
        }
        count = 0;
        prevlen = curlen;
        if (nextlen === 0) {
            max_count = 138;
            min_count = 3;
        } else if (curlen === nextlen) {
            max_count = 6;
            min_count = 3;
        } else {
            max_count = 7;
            min_count = 4;
        }
    }
};
var $4be890f3fd768985$var$build_bl_tree = (s)=>{
    let max_blindex;
    $4be890f3fd768985$var$scan_tree(s, s.dyn_ltree, s.l_desc.max_code);
    $4be890f3fd768985$var$scan_tree(s, s.dyn_dtree, s.d_desc.max_code);
    $4be890f3fd768985$var$build_tree(s, s.bl_desc);
    for(max_blindex = $4be890f3fd768985$var$BL_CODES - 1; max_blindex >= 3; max_blindex--)if (s.bl_tree[$4be890f3fd768985$var$bl_order[max_blindex] * 2 + 1] !== 0) break;
    s.opt_len += 3 * (max_blindex + 1) + 5 + 5 + 4;
    return max_blindex;
};
var $4be890f3fd768985$var$send_all_trees = (s, lcodes, dcodes, blcodes)=>{
    let rank;
    $4be890f3fd768985$var$send_bits(s, lcodes - 257, 5);
    $4be890f3fd768985$var$send_bits(s, dcodes - 1, 5);
    $4be890f3fd768985$var$send_bits(s, blcodes - 4, 4);
    for(rank = 0; rank < blcodes; rank++)$4be890f3fd768985$var$send_bits(s, s.bl_tree[$4be890f3fd768985$var$bl_order[rank] * 2 + 1], 3);
    $4be890f3fd768985$var$send_tree(s, s.dyn_ltree, lcodes - 1);
    $4be890f3fd768985$var$send_tree(s, s.dyn_dtree, dcodes - 1);
};
var $4be890f3fd768985$var$detect_data_type = (s)=>{
    let block_mask = 4093624447;
    let n;
    for(n = 0; n <= 31; n++, block_mask >>>= 1)if (block_mask & 1 && s.dyn_ltree[n * 2] !== 0) return $4be890f3fd768985$var$Z_BINARY;
    if (s.dyn_ltree[18] !== 0 || s.dyn_ltree[20] !== 0 || s.dyn_ltree[26] !== 0) return $4be890f3fd768985$var$Z_TEXT;
    for(n = 32; n < $4be890f3fd768985$var$LITERALS; n++)if (s.dyn_ltree[n * 2] !== 0) return $4be890f3fd768985$var$Z_TEXT;
    return $4be890f3fd768985$var$Z_BINARY;
};
var $4be890f3fd768985$var$static_init_done = false;
var $4be890f3fd768985$var$_tr_init = (s)=>{
    if (!$4be890f3fd768985$var$static_init_done) {
        $4be890f3fd768985$var$tr_static_init();
        $4be890f3fd768985$var$static_init_done = true;
    }
    s.l_desc = new $4be890f3fd768985$var$TreeDesc(s.dyn_ltree, $4be890f3fd768985$var$static_l_desc);
    s.d_desc = new $4be890f3fd768985$var$TreeDesc(s.dyn_dtree, $4be890f3fd768985$var$static_d_desc);
    s.bl_desc = new $4be890f3fd768985$var$TreeDesc(s.bl_tree, $4be890f3fd768985$var$static_bl_desc);
    s.bi_buf = 0;
    s.bi_valid = 0;
    $4be890f3fd768985$var$init_block(s);
};
var $4be890f3fd768985$var$_tr_stored_block = (s, buf, stored_len, last)=>{
    $4be890f3fd768985$var$send_bits(s, ($4be890f3fd768985$var$STORED_BLOCK << 1) + (last ? 1 : 0), 3);
    $4be890f3fd768985$var$bi_windup(s);
    $4be890f3fd768985$var$put_short(s, stored_len);
    $4be890f3fd768985$var$put_short(s, ~stored_len);
    if (stored_len) s.pending_buf.set(s.window.subarray(buf, buf + stored_len), s.pending);
    s.pending += stored_len;
};
var $4be890f3fd768985$var$_tr_align = (s)=>{
    $4be890f3fd768985$var$send_bits(s, $4be890f3fd768985$var$STATIC_TREES << 1, 3);
    $4be890f3fd768985$var$send_code(s, $4be890f3fd768985$var$END_BLOCK, $4be890f3fd768985$var$static_ltree);
    $4be890f3fd768985$var$bi_flush(s);
};
var $4be890f3fd768985$var$_tr_flush_block = (s, buf, stored_len, last)=>{
    let opt_lenb, static_lenb;
    let max_blindex = 0;
    if (s.level > 0) {
        if (s.strm.data_type === $4be890f3fd768985$var$Z_UNKNOWN) s.strm.data_type = $4be890f3fd768985$var$detect_data_type(s);
        $4be890f3fd768985$var$build_tree(s, s.l_desc);
        $4be890f3fd768985$var$build_tree(s, s.d_desc);
        max_blindex = $4be890f3fd768985$var$build_bl_tree(s);
        opt_lenb = s.opt_len + 3 + 7 >>> 3;
        static_lenb = s.static_len + 3 + 7 >>> 3;
        if (static_lenb <= opt_lenb || s.strategy === $4be890f3fd768985$var$Z_FIXED$1) opt_lenb = static_lenb;
    } else opt_lenb = static_lenb = stored_len + 5;
    if (stored_len + 4 <= opt_lenb && buf !== -1) $4be890f3fd768985$var$_tr_stored_block(s, buf, stored_len, last);
    else if (s.strategy === $4be890f3fd768985$var$Z_FIXED$1 || static_lenb === opt_lenb) {
        $4be890f3fd768985$var$send_bits(s, ($4be890f3fd768985$var$STATIC_TREES << 1) + (last ? 1 : 0), 3);
        $4be890f3fd768985$var$compress_block(s, $4be890f3fd768985$var$static_ltree, $4be890f3fd768985$var$static_dtree);
    } else {
        $4be890f3fd768985$var$send_bits(s, ($4be890f3fd768985$var$DYN_TREES << 1) + (last ? 1 : 0), 3);
        $4be890f3fd768985$var$send_all_trees(s, s.l_desc.max_code + 1, s.d_desc.max_code + 1, max_blindex + 1);
        $4be890f3fd768985$var$compress_block(s, s.dyn_ltree, s.dyn_dtree);
    }
    $4be890f3fd768985$var$init_block(s);
    if (last) $4be890f3fd768985$var$bi_windup(s);
};
var $4be890f3fd768985$var$_tr_tally = (s, dist, lc)=>{
    s.pending_buf[s.sym_buf + s.sym_next++] = dist;
    s.pending_buf[s.sym_buf + s.sym_next++] = dist >> 8;
    s.pending_buf[s.sym_buf + s.sym_next++] = lc;
    if (dist === 0) s.dyn_ltree[lc * 2]++;
    else {
        s.matches++;
        dist--;
        s.dyn_ltree[($4be890f3fd768985$var$_length_code[lc] + $4be890f3fd768985$var$LITERALS + 1) * 2]++;
        s.dyn_dtree[$4be890f3fd768985$var$d_code(dist) * 2]++;
    }
    return s.sym_next === s.sym_end;
};
//#endregion
//#region src/zlib/adler32.mjs
var $4be890f3fd768985$var$adler32 = (adler, buf, len, pos)=>{
    let s1 = adler & 65535 | 0, s2 = adler >>> 16 & 65535 | 0, n = 0;
    while(len !== 0){
        n = len > 2e3 ? 2e3 : len;
        len -= n;
        do {
            s1 = s1 + buf[pos++] | 0;
            s2 = s2 + s1 | 0;
        }while (--n);
        s1 %= 65521;
        s2 %= 65521;
    }
    return s1 | s2 << 16 | 0;
};
//#endregion
//#region src/zlib/crc32.mjs
var $4be890f3fd768985$var$makeTable = ()=>{
    const table = new Uint32Array(2048);
    let c;
    for(let n = 0; n < 256; n++){
        c = n;
        for(let k = 0; k < 8; k++)c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
        table[n] = c;
    }
    for(let n = 0; n < 256; n++){
        c = table[n];
        for(let k = 256; k < 2048; k += 256){
            c = table[c & 255] ^ c >>> 8;
            table[k + n] = c;
        }
    }
    return table;
};
var $4be890f3fd768985$var$crcTable = $4be890f3fd768985$var$makeTable();
var $4be890f3fd768985$var$crc32 = (crc, buf, len, pos)=>{
    const t = $4be890f3fd768985$var$crcTable;
    const end = pos + len;
    let i = pos;
    crc ^= -1;
    for(const end8 = end - 7; i < end8; i += 8){
        crc ^= buf[i] | buf[i + 1] << 8 | buf[i + 2] << 16 | buf[i + 3] << 24;
        crc = t[1792 + (crc & 255)] ^ t[1536 + (crc >>> 8 & 255)] ^ t[1280 + (crc >>> 16 & 255)] ^ t[1024 + (crc >>> 24)] ^ t[768 + buf[i + 4]] ^ t[512 + buf[i + 5]] ^ t[256 + buf[i + 6]] ^ t[buf[i + 7]];
    }
    for(; i < end; i++)crc = crc >>> 8 ^ t[(crc ^ buf[i]) & 255];
    return crc ^ -1;
};
//#endregion
//#region src/zlib/messages.mjs
var $4be890f3fd768985$var$messages_default = {
    2: "need dictionary",
    1: "stream end",
    0: "",
    "-1": "file error",
    "-2": "stream error",
    "-3": "data error",
    "-4": "insufficient memory",
    "-5": "buffer error",
    "-6": "incompatible version"
};
//#endregion
//#region src/zlib/constants.mjs
var $4be890f3fd768985$export$42f4745f1c26c0e0 = 0;
var $4be890f3fd768985$export$33426367120afc62 = 1;
var $4be890f3fd768985$export$aa63ba3db7bec1e8 = 2;
var $4be890f3fd768985$export$fea7351fd2ac4587 = 3;
var $4be890f3fd768985$export$c3a8169e0324db90 = 4;
var $4be890f3fd768985$export$64f5ebbda92d76a4 = 5;
var $4be890f3fd768985$export$d40488bd0143eea3 = 6;
var $4be890f3fd768985$export$9bb29347a2ad6539 = 0;
var $4be890f3fd768985$export$713dddfe32c09029 = 1;
var $4be890f3fd768985$export$6439ea2850548732 = 2;
var $4be890f3fd768985$export$574da239b49ce606 = -1;
var $4be890f3fd768985$export$65c4e4706f2345e0 = -2;
var $4be890f3fd768985$export$a2e3f9cfa544cf1 = -3;
var $4be890f3fd768985$export$19d33155966de75f = -4;
var $4be890f3fd768985$export$3efdc3c5bd3f45f0 = -5;
var $4be890f3fd768985$export$de436d5b054e4eb9 = 1;
var $4be890f3fd768985$export$9af8f37524c6194b = 2;
var $4be890f3fd768985$export$c826bb99a7e1e537 = 3;
var $4be890f3fd768985$export$421444a021b89779 = 4;
var $4be890f3fd768985$export$b48c8a48df573635 = 0;
//#endregion
//#region src/zlib/deflate.mjs
var $4be890f3fd768985$var$MAX_MEM_LEVEL = 9;
var $4be890f3fd768985$var$MAX_WBITS = 15;
var $4be890f3fd768985$var$DEF_MEM_LEVEL = 8;
var $4be890f3fd768985$var$HEAP_SIZE = 573;
var $4be890f3fd768985$var$MIN_MATCH = 3;
var $4be890f3fd768985$var$MAX_MATCH = 258;
var $4be890f3fd768985$var$MIN_LOOKAHEAD = 262;
var $4be890f3fd768985$var$PRESET_DICT = 32;
var $4be890f3fd768985$var$INIT_STATE = 42;
var $4be890f3fd768985$var$GZIP_STATE = 57;
var $4be890f3fd768985$var$EXTRA_STATE = 69;
var $4be890f3fd768985$var$NAME_STATE = 73;
var $4be890f3fd768985$var$COMMENT_STATE = 91;
var $4be890f3fd768985$var$HCRC_STATE = 103;
var $4be890f3fd768985$var$BUSY_STATE = 113;
var $4be890f3fd768985$var$FINISH_STATE = 666;
var $4be890f3fd768985$var$BS_NEED_MORE = 1;
var $4be890f3fd768985$var$BS_BLOCK_DONE = 2;
var $4be890f3fd768985$var$BS_FINISH_STARTED = 3;
var $4be890f3fd768985$var$BS_FINISH_DONE = 4;
var $4be890f3fd768985$var$OS_CODE = 3;
var $4be890f3fd768985$var$err = (strm, errorCode)=>{
    strm.msg = $4be890f3fd768985$var$messages_default[errorCode];
    return errorCode;
};
var $4be890f3fd768985$var$rank = (f)=>{
    return f * 2 - (f > 4 ? 9 : 0);
};
var $4be890f3fd768985$var$zero = (buf)=>{
    let len = buf.length;
    while(--len >= 0)buf[len] = 0;
};
var $4be890f3fd768985$var$slide_hash = (s)=>{
    let n, m;
    let p;
    let wsize = s.w_size;
    n = s.hash_size;
    p = n;
    do {
        m = s.head[--p];
        s.head[p] = m >= wsize ? m - wsize : 0;
    }while (--n);
    n = wsize;
    p = n;
    do {
        m = s.prev[--p];
        s.prev[p] = m >= wsize ? m - wsize : 0;
    }while (--n);
};
var $4be890f3fd768985$var$HASH = (s, prev, data)=>(prev << s.hash_shift ^ data) & s.hash_mask;
var $4be890f3fd768985$var$INSERT_STRING = (s, str)=>{
    let h;
    if (s.legacy_hash) h = s.ins_h = $4be890f3fd768985$var$HASH(s, s.ins_h, s.window[str + $4be890f3fd768985$var$MIN_MATCH - 1]);
    else {
        const w = s.window;
        const value = w[str] | w[str + 1] << 8 | w[str + 2] << 16 | w[str + 3] << 24;
        h = s.ins_h = Math.imul(value, 66521) + 66521 >>> 16 & s.hash_mask;
    }
    const hash_head = s.prev[str & s.w_mask] = s.head[h];
    s.head[h] = str;
    return hash_head;
};
var $4be890f3fd768985$var$flush_pending = (strm)=>{
    const s = strm.state;
    let len = s.pending;
    if (len > strm.avail_out) len = strm.avail_out;
    if (len === 0) return;
    strm.output.set(s.pending_buf.subarray(s.pending_out, s.pending_out + len), strm.next_out);
    strm.next_out += len;
    s.pending_out += len;
    strm.total_out += len;
    strm.avail_out -= len;
    s.pending -= len;
    if (s.pending === 0) s.pending_out = 0;
};
var $4be890f3fd768985$var$flush_block_only = (s, last)=>{
    $4be890f3fd768985$var$_tr_flush_block(s, s.block_start >= 0 ? s.block_start : -1, s.strstart - s.block_start, last);
    s.block_start = s.strstart;
    $4be890f3fd768985$var$flush_pending(s.strm);
};
var $4be890f3fd768985$var$put_byte = (s, b)=>{
    s.pending_buf[s.pending++] = b;
};
var $4be890f3fd768985$var$putShortMSB = (s, b)=>{
    s.pending_buf[s.pending++] = b >>> 8 & 255;
    s.pending_buf[s.pending++] = b & 255;
};
var $4be890f3fd768985$var$read_buf = (strm, buf, start, size)=>{
    let len = strm.avail_in;
    if (len > size) len = size;
    if (len === 0) return 0;
    strm.avail_in -= len;
    buf.set(strm.input.subarray(strm.next_in, strm.next_in + len), start);
    if (strm.state.wrap === 1) strm.adler = $4be890f3fd768985$var$adler32(strm.adler, buf, len, start);
    else if (strm.state.wrap === 2) strm.adler = $4be890f3fd768985$var$crc32(strm.adler, buf, len, start);
    strm.next_in += len;
    strm.total_in += len;
    return len;
};
var $4be890f3fd768985$var$longest_match = (s, cur_match)=>{
    let chain_length = s.max_chain_length;
    let scan = s.strstart;
    let match;
    let len;
    let best_len = s.prev_length;
    let nice_match = s.nice_match;
    const limit = s.strstart > s.w_size - $4be890f3fd768985$var$MIN_LOOKAHEAD ? s.strstart - (s.w_size - $4be890f3fd768985$var$MIN_LOOKAHEAD) : 0;
    const _win = s.window;
    const wmask = s.w_mask;
    const prev = s.prev;
    const strend = s.strstart + $4be890f3fd768985$var$MAX_MATCH;
    let scan_end1 = _win[scan + best_len - 1];
    let scan_end = _win[scan + best_len];
    if (s.prev_length >= s.good_match) chain_length >>= 2;
    if (nice_match > s.lookahead) nice_match = s.lookahead;
    do {
        match = cur_match;
        if (_win[match + best_len] !== scan_end || _win[match + best_len - 1] !== scan_end1 || _win[match] !== _win[scan] || _win[++match] !== _win[scan + 1]) continue;
        scan += 2;
        match++;
        do ;
        while (_win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && scan < strend);
        len = $4be890f3fd768985$var$MAX_MATCH - (strend - scan);
        scan = strend - $4be890f3fd768985$var$MAX_MATCH;
        if (len > best_len) {
            s.match_start = cur_match;
            best_len = len;
            if (len >= nice_match) break;
            scan_end1 = _win[scan + best_len - 1];
            scan_end = _win[scan + best_len];
        }
    }while ((cur_match = prev[cur_match & wmask]) > limit && --chain_length !== 0);
    if (best_len <= s.lookahead) return best_len;
    return s.lookahead;
};
var $4be890f3fd768985$var$fill_window = (s)=>{
    const _w_size = s.w_size;
    let n, more, str;
    do {
        more = s.window_size - s.lookahead - s.strstart;
        if (s.strstart >= _w_size + (_w_size - $4be890f3fd768985$var$MIN_LOOKAHEAD)) {
            s.window.set(s.window.subarray(_w_size, _w_size + _w_size - more), 0);
            s.match_start -= _w_size;
            s.strstart -= _w_size;
            s.block_start -= _w_size;
            if (s.insert > s.strstart) s.insert = s.strstart;
            $4be890f3fd768985$var$slide_hash(s);
            more += _w_size;
        }
        if (s.strm.avail_in === 0) break;
        n = $4be890f3fd768985$var$read_buf(s.strm, s.window, s.strstart + s.lookahead, more);
        s.lookahead += n;
        if (!s.legacy_hash) {
            if (s.lookahead + s.insert > $4be890f3fd768985$var$MIN_MATCH) {
                str = s.strstart - s.insert;
                while(s.insert){
                    $4be890f3fd768985$var$INSERT_STRING(s, str);
                    str++;
                    s.insert--;
                    if (s.lookahead + s.insert <= $4be890f3fd768985$var$MIN_MATCH) break;
                }
            }
        } else if (s.lookahead + s.insert >= $4be890f3fd768985$var$MIN_MATCH) {
            str = s.strstart - s.insert;
            s.ins_h = s.window[str];
            s.ins_h = $4be890f3fd768985$var$HASH(s, s.ins_h, s.window[str + 1]);
            while(s.insert){
                $4be890f3fd768985$var$INSERT_STRING(s, str);
                str++;
                s.insert--;
                if (s.lookahead + s.insert < $4be890f3fd768985$var$MIN_MATCH) break;
            }
        }
    }while (s.lookahead < $4be890f3fd768985$var$MIN_LOOKAHEAD && s.strm.avail_in !== 0);
};
var $4be890f3fd768985$var$deflate_stored = (s, flush)=>{
    let min_block = s.pending_buf_size - 5 > s.w_size ? s.w_size : s.pending_buf_size - 5;
    let len, left, have, last = 0;
    let used = s.strm.avail_in;
    do {
        len = 65535;
        have = s.bi_valid + 42 >> 3;
        if (s.strm.avail_out < have) break;
        have = s.strm.avail_out - have;
        left = s.strstart - s.block_start;
        if (len > left + s.strm.avail_in) len = left + s.strm.avail_in;
        if (len > have) len = have;
        if (len < min_block && (len === 0 && flush !== 4 || flush === 0 || len !== left + s.strm.avail_in)) break;
        last = flush === 4 && len === left + s.strm.avail_in ? 1 : 0;
        $4be890f3fd768985$var$_tr_stored_block(s, 0, 0, last);
        s.pending_buf[s.pending - 4] = len;
        s.pending_buf[s.pending - 3] = len >> 8;
        s.pending_buf[s.pending - 2] = ~len;
        s.pending_buf[s.pending - 1] = ~len >> 8;
        $4be890f3fd768985$var$flush_pending(s.strm);
        if (left) {
            if (left > len) left = len;
            s.strm.output.set(s.window.subarray(s.block_start, s.block_start + left), s.strm.next_out);
            s.strm.next_out += left;
            s.strm.avail_out -= left;
            s.strm.total_out += left;
            s.block_start += left;
            len -= left;
        }
        if (len) {
            $4be890f3fd768985$var$read_buf(s.strm, s.strm.output, s.strm.next_out, len);
            s.strm.next_out += len;
            s.strm.avail_out -= len;
            s.strm.total_out += len;
        }
    }while (last === 0);
    used -= s.strm.avail_in;
    if (used) {
        if (used >= s.w_size) {
            s.matches = 2;
            s.window.set(s.strm.input.subarray(s.strm.next_in - s.w_size, s.strm.next_in), 0);
            s.strstart = s.w_size;
            s.insert = s.strstart;
        } else {
            if (s.window_size - s.strstart <= used) {
                s.strstart -= s.w_size;
                s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
                if (s.matches < 2) s.matches++;
                if (s.insert > s.strstart) s.insert = s.strstart;
            }
            s.window.set(s.strm.input.subarray(s.strm.next_in - used, s.strm.next_in), s.strstart);
            s.strstart += used;
            s.insert += used > s.w_size - s.insert ? s.w_size - s.insert : used;
        }
        s.block_start = s.strstart;
    }
    if (s.high_water < s.strstart) s.high_water = s.strstart;
    if (last) return $4be890f3fd768985$var$BS_FINISH_DONE;
    if (flush !== 0 && flush !== 4 && s.strm.avail_in === 0 && s.strstart === s.block_start) return $4be890f3fd768985$var$BS_BLOCK_DONE;
    have = s.window_size - s.strstart;
    if (s.strm.avail_in > have && s.block_start >= s.w_size) {
        s.block_start -= s.w_size;
        s.strstart -= s.w_size;
        s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
        if (s.matches < 2) s.matches++;
        have += s.w_size;
        if (s.insert > s.strstart) s.insert = s.strstart;
    }
    if (have > s.strm.avail_in) have = s.strm.avail_in;
    if (have) {
        $4be890f3fd768985$var$read_buf(s.strm, s.window, s.strstart, have);
        s.strstart += have;
        s.insert += have > s.w_size - s.insert ? s.w_size - s.insert : have;
    }
    if (s.high_water < s.strstart) s.high_water = s.strstart;
    have = s.bi_valid + 42 >> 3;
    have = s.pending_buf_size - have > 65535 ? 65535 : s.pending_buf_size - have;
    min_block = have > s.w_size ? s.w_size : have;
    left = s.strstart - s.block_start;
    if (left >= min_block || (left || flush === 4) && flush !== 0 && s.strm.avail_in === 0 && left <= have) {
        len = left > have ? have : left;
        last = flush === 4 && s.strm.avail_in === 0 && len === left ? 1 : 0;
        $4be890f3fd768985$var$_tr_stored_block(s, s.block_start, len, last);
        s.block_start += len;
        $4be890f3fd768985$var$flush_pending(s.strm);
    }
    return last ? $4be890f3fd768985$var$BS_FINISH_STARTED : $4be890f3fd768985$var$BS_NEED_MORE;
};
var $4be890f3fd768985$var$deflate_fast = (s, flush)=>{
    let hash_head;
    let bflush;
    for(;;){
        if (s.lookahead < $4be890f3fd768985$var$MIN_LOOKAHEAD) {
            $4be890f3fd768985$var$fill_window(s);
            if (s.lookahead < $4be890f3fd768985$var$MIN_LOOKAHEAD && flush === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
            if (s.lookahead === 0) break;
        }
        hash_head = 0;
        if (s.lookahead >= $4be890f3fd768985$var$MIN_MATCH) hash_head = $4be890f3fd768985$var$INSERT_STRING(s, s.strstart);
        if (hash_head !== 0 && s.strstart - hash_head <= s.w_size - $4be890f3fd768985$var$MIN_LOOKAHEAD) s.match_length = $4be890f3fd768985$var$longest_match(s, hash_head);
        if (s.match_length >= $4be890f3fd768985$var$MIN_MATCH) {
            /*** _tr_tally_dist(s, s.strstart - s.match_start,
			s.match_length - MIN_MATCH, bflush); ***/ bflush = $4be890f3fd768985$var$_tr_tally(s, s.strstart - s.match_start, s.match_length - $4be890f3fd768985$var$MIN_MATCH);
            s.lookahead -= s.match_length;
            if (s.match_length <= s.max_lazy_match && s.lookahead >= $4be890f3fd768985$var$MIN_MATCH) {
                s.match_length--;
                do {
                    s.strstart++;
                    hash_head = $4be890f3fd768985$var$INSERT_STRING(s, s.strstart);
                }while (--s.match_length !== 0);
                s.strstart++;
            } else {
                s.strstart += s.match_length;
                s.match_length = 0;
                if (s.legacy_hash) {
                    s.ins_h = s.window[s.strstart];
                    s.ins_h = $4be890f3fd768985$var$HASH(s, s.ins_h, s.window[s.strstart + 1]);
                }
            }
        } else {
            /*** _tr_tally_lit(s, s.window[s.strstart], bflush); ***/ bflush = $4be890f3fd768985$var$_tr_tally(s, 0, s.window[s.strstart]);
            s.lookahead--;
            s.strstart++;
        }
        if (bflush) {
            /*** FLUSH_BLOCK(s, 0); ***/ $4be890f3fd768985$var$flush_block_only(s, false);
            if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
        }
    }
    s.insert = s.strstart < $4be890f3fd768985$var$MIN_MATCH - 1 ? s.strstart : $4be890f3fd768985$var$MIN_MATCH - 1;
    if (flush === 4) {
        /*** FLUSH_BLOCK(s, 1); ***/ $4be890f3fd768985$var$flush_block_only(s, true);
        if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_FINISH_STARTED;
        return $4be890f3fd768985$var$BS_FINISH_DONE;
    }
    if (s.sym_next) {
        /*** FLUSH_BLOCK(s, 0); ***/ $4be890f3fd768985$var$flush_block_only(s, false);
        if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
    }
    return $4be890f3fd768985$var$BS_BLOCK_DONE;
};
var $4be890f3fd768985$var$deflate_slow = (s, flush)=>{
    let hash_head;
    let bflush;
    let max_insert;
    for(;;){
        if (s.lookahead < $4be890f3fd768985$var$MIN_LOOKAHEAD) {
            $4be890f3fd768985$var$fill_window(s);
            if (s.lookahead < $4be890f3fd768985$var$MIN_LOOKAHEAD && flush === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
            if (s.lookahead === 0) break;
        }
        hash_head = 0;
        if (s.lookahead >= $4be890f3fd768985$var$MIN_MATCH) hash_head = $4be890f3fd768985$var$INSERT_STRING(s, s.strstart);
        s.prev_length = s.match_length;
        s.prev_match = s.match_start;
        s.match_length = $4be890f3fd768985$var$MIN_MATCH - 1;
        if (hash_head !== 0 && s.prev_length < s.max_lazy_match && s.strstart - hash_head <= s.w_size - $4be890f3fd768985$var$MIN_LOOKAHEAD) {
            s.match_length = $4be890f3fd768985$var$longest_match(s, hash_head);
            if (s.match_length <= 5 && (s.strategy === 1 || s.match_length === $4be890f3fd768985$var$MIN_MATCH && s.strstart - s.match_start > 4096)) s.match_length = $4be890f3fd768985$var$MIN_MATCH - 1;
        }
        if (s.prev_length >= $4be890f3fd768985$var$MIN_MATCH && s.match_length <= s.prev_length) {
            max_insert = s.strstart + s.lookahead - $4be890f3fd768985$var$MIN_MATCH;
            /***_tr_tally_dist(s, s.strstart - 1 - s.prev_match,
			s.prev_length - MIN_MATCH, bflush);***/ bflush = $4be890f3fd768985$var$_tr_tally(s, s.strstart - 1 - s.prev_match, s.prev_length - $4be890f3fd768985$var$MIN_MATCH);
            s.lookahead -= s.prev_length - 1;
            s.prev_length -= 2;
            do if (++s.strstart <= max_insert) hash_head = $4be890f3fd768985$var$INSERT_STRING(s, s.strstart);
            while (--s.prev_length !== 0);
            s.match_available = 0;
            s.match_length = $4be890f3fd768985$var$MIN_MATCH - 1;
            s.strstart++;
            if (bflush) {
                /*** FLUSH_BLOCK(s, 0); ***/ $4be890f3fd768985$var$flush_block_only(s, false);
                if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
            }
        } else if (s.match_available) {
            /*** _tr_tally_lit(s, s.window[s.strstart-1], bflush); ***/ bflush = $4be890f3fd768985$var$_tr_tally(s, 0, s.window[s.strstart - 1]);
            if (bflush) /*** FLUSH_BLOCK_ONLY(s, 0) ***/ $4be890f3fd768985$var$flush_block_only(s, false);
            s.strstart++;
            s.lookahead--;
            if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
        } else {
            s.match_available = 1;
            s.strstart++;
            s.lookahead--;
        }
    }
    if (s.match_available) {
        /*** _tr_tally_lit(s, s.window[s.strstart-1], bflush); ***/ bflush = $4be890f3fd768985$var$_tr_tally(s, 0, s.window[s.strstart - 1]);
        s.match_available = 0;
    }
    s.insert = s.strstart < $4be890f3fd768985$var$MIN_MATCH - 1 ? s.strstart : $4be890f3fd768985$var$MIN_MATCH - 1;
    if (flush === 4) {
        /*** FLUSH_BLOCK(s, 1); ***/ $4be890f3fd768985$var$flush_block_only(s, true);
        if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_FINISH_STARTED;
        return $4be890f3fd768985$var$BS_FINISH_DONE;
    }
    if (s.sym_next) {
        /*** FLUSH_BLOCK(s, 0); ***/ $4be890f3fd768985$var$flush_block_only(s, false);
        if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
    }
    return $4be890f3fd768985$var$BS_BLOCK_DONE;
};
var $4be890f3fd768985$var$deflate_rle = (s, flush)=>{
    let bflush;
    let prev;
    let scan, strend;
    const _win = s.window;
    for(;;){
        if (s.lookahead <= $4be890f3fd768985$var$MAX_MATCH) {
            $4be890f3fd768985$var$fill_window(s);
            if (s.lookahead <= $4be890f3fd768985$var$MAX_MATCH && flush === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
            if (s.lookahead === 0) break;
        }
        s.match_length = 0;
        if (s.lookahead >= $4be890f3fd768985$var$MIN_MATCH && s.strstart > 0) {
            scan = s.strstart - 1;
            prev = _win[scan];
            if (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan]) {
                strend = s.strstart + $4be890f3fd768985$var$MAX_MATCH;
                do ;
                while (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && scan < strend);
                s.match_length = $4be890f3fd768985$var$MAX_MATCH - (strend - scan);
                if (s.match_length > s.lookahead) s.match_length = s.lookahead;
            }
        }
        if (s.match_length >= $4be890f3fd768985$var$MIN_MATCH) {
            /*** _tr_tally_dist(s, 1, s.match_length - MIN_MATCH, bflush); ***/ bflush = $4be890f3fd768985$var$_tr_tally(s, 1, s.match_length - $4be890f3fd768985$var$MIN_MATCH);
            s.lookahead -= s.match_length;
            s.strstart += s.match_length;
            s.match_length = 0;
        } else {
            /*** _tr_tally_lit(s, s.window[s.strstart], bflush); ***/ bflush = $4be890f3fd768985$var$_tr_tally(s, 0, s.window[s.strstart]);
            s.lookahead--;
            s.strstart++;
        }
        if (bflush) {
            /*** FLUSH_BLOCK(s, 0); ***/ $4be890f3fd768985$var$flush_block_only(s, false);
            if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
        }
    }
    s.insert = 0;
    if (flush === 4) {
        /*** FLUSH_BLOCK(s, 1); ***/ $4be890f3fd768985$var$flush_block_only(s, true);
        if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_FINISH_STARTED;
        return $4be890f3fd768985$var$BS_FINISH_DONE;
    }
    if (s.sym_next) {
        /*** FLUSH_BLOCK(s, 0); ***/ $4be890f3fd768985$var$flush_block_only(s, false);
        if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
    }
    return $4be890f3fd768985$var$BS_BLOCK_DONE;
};
var $4be890f3fd768985$var$deflate_huff = (s, flush)=>{
    let bflush;
    for(;;){
        if (s.lookahead === 0) {
            $4be890f3fd768985$var$fill_window(s);
            if (s.lookahead === 0) {
                if (flush === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
                break;
            }
        }
        s.match_length = 0;
        /*** _tr_tally_lit(s, s.window[s.strstart], bflush); ***/ bflush = $4be890f3fd768985$var$_tr_tally(s, 0, s.window[s.strstart]);
        s.lookahead--;
        s.strstart++;
        if (bflush) {
            /*** FLUSH_BLOCK(s, 0); ***/ $4be890f3fd768985$var$flush_block_only(s, false);
            if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
        }
    }
    s.insert = 0;
    if (flush === 4) {
        /*** FLUSH_BLOCK(s, 1); ***/ $4be890f3fd768985$var$flush_block_only(s, true);
        if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_FINISH_STARTED;
        return $4be890f3fd768985$var$BS_FINISH_DONE;
    }
    if (s.sym_next) {
        /*** FLUSH_BLOCK(s, 0); ***/ $4be890f3fd768985$var$flush_block_only(s, false);
        if (s.strm.avail_out === 0) return $4be890f3fd768985$var$BS_NEED_MORE;
    }
    return $4be890f3fd768985$var$BS_BLOCK_DONE;
};
var $4be890f3fd768985$var$Config = class {
    constructor(good_length, max_lazy, nice_length, max_chain, func){
        this.good_length = good_length;
        this.max_lazy = max_lazy;
        this.nice_length = nice_length;
        this.max_chain = max_chain;
        this.func = func;
    }
};
var $4be890f3fd768985$var$configuration_table = [
    new $4be890f3fd768985$var$Config(0, 0, 0, 0, $4be890f3fd768985$var$deflate_stored),
    new $4be890f3fd768985$var$Config(4, 4, 8, 4, $4be890f3fd768985$var$deflate_fast),
    new $4be890f3fd768985$var$Config(4, 5, 16, 8, $4be890f3fd768985$var$deflate_fast),
    new $4be890f3fd768985$var$Config(4, 6, 32, 32, $4be890f3fd768985$var$deflate_fast),
    new $4be890f3fd768985$var$Config(4, 4, 16, 16, $4be890f3fd768985$var$deflate_slow),
    new $4be890f3fd768985$var$Config(8, 16, 32, 32, $4be890f3fd768985$var$deflate_slow),
    new $4be890f3fd768985$var$Config(8, 16, 128, 128, $4be890f3fd768985$var$deflate_slow),
    new $4be890f3fd768985$var$Config(8, 32, 128, 256, $4be890f3fd768985$var$deflate_slow),
    new $4be890f3fd768985$var$Config(32, 128, 258, 1024, $4be890f3fd768985$var$deflate_slow),
    new $4be890f3fd768985$var$Config(32, 258, 258, 4096, $4be890f3fd768985$var$deflate_slow)
];
var $4be890f3fd768985$var$lm_init = (s)=>{
    s.window_size = 2 * s.w_size;
    /*** CLEAR_HASH(s); ***/ $4be890f3fd768985$var$zero(s.head);
    s.max_lazy_match = $4be890f3fd768985$var$configuration_table[s.level].max_lazy;
    s.good_match = $4be890f3fd768985$var$configuration_table[s.level].good_length;
    s.nice_match = $4be890f3fd768985$var$configuration_table[s.level].nice_length;
    s.max_chain_length = $4be890f3fd768985$var$configuration_table[s.level].max_chain;
    s.strstart = 0;
    s.block_start = 0;
    s.lookahead = 0;
    s.insert = 0;
    s.match_length = s.prev_length = $4be890f3fd768985$var$MIN_MATCH - 1;
    s.match_available = 0;
    s.ins_h = 0;
};
var $4be890f3fd768985$var$DeflateState = class {
    constructor(){
        this.strm = null;
        this.status = 0;
        this.pending_buf = null;
        this.pending_buf_size = 0;
        this.pending_out = 0;
        this.pending = 0;
        this.wrap = 0;
        this.gzhead = null;
        this.gzindex = 0;
        this.method = 8;
        this.last_flush = -1;
        this.w_size = 0;
        this.w_bits = 0;
        this.w_mask = 0;
        this.window = null;
        this.window_size = 0;
        this.prev = null;
        this.head = null;
        this.ins_h = 0;
        this.legacy_hash = 0;
        this.hash_size = 0;
        this.hash_bits = 0;
        this.hash_mask = 0;
        this.hash_shift = 0;
        this.block_start = 0;
        this.match_length = 0;
        this.prev_match = 0;
        this.match_available = 0;
        this.strstart = 0;
        this.match_start = 0;
        this.lookahead = 0;
        this.prev_length = 0;
        this.max_chain_length = 0;
        this.max_lazy_match = 0;
        this.level = 0;
        this.strategy = 0;
        this.good_match = 0;
        this.nice_match = 0;
        this.dyn_ltree = new Uint16Array($4be890f3fd768985$var$HEAP_SIZE * 2);
        this.dyn_dtree = /* @__PURE__ */ new Uint16Array(122);
        this.bl_tree = /* @__PURE__ */ new Uint16Array(78);
        $4be890f3fd768985$var$zero(this.dyn_ltree);
        $4be890f3fd768985$var$zero(this.dyn_dtree);
        $4be890f3fd768985$var$zero(this.bl_tree);
        this.l_desc = null;
        this.d_desc = null;
        this.bl_desc = null;
        this.bl_count = /* @__PURE__ */ new Uint16Array(16);
        this.heap = /* @__PURE__ */ new Uint16Array(573);
        $4be890f3fd768985$var$zero(this.heap);
        this.heap_len = 0;
        this.heap_max = 0;
        this.depth = /* @__PURE__ */ new Uint16Array(573);
        $4be890f3fd768985$var$zero(this.depth);
        this.sym_buf = 0;
        this.lit_bufsize = 0;
        this.sym_next = 0;
        this.sym_end = 0;
        this.opt_len = 0;
        this.static_len = 0;
        this.matches = 0;
        this.insert = 0;
        this.bi_buf = 0;
        this.bi_valid = 0;
    }
};
var $4be890f3fd768985$var$deflateStateCheck = (strm)=>{
    if (!strm) return 1;
    const s = strm.state;
    if (!s || s.strm !== strm || s.status !== $4be890f3fd768985$var$INIT_STATE && s.status !== $4be890f3fd768985$var$GZIP_STATE && s.status !== $4be890f3fd768985$var$EXTRA_STATE && s.status !== $4be890f3fd768985$var$NAME_STATE && s.status !== $4be890f3fd768985$var$COMMENT_STATE && s.status !== $4be890f3fd768985$var$HCRC_STATE && s.status !== $4be890f3fd768985$var$BUSY_STATE && s.status !== $4be890f3fd768985$var$FINISH_STATE) return 1;
    return 0;
};
var $4be890f3fd768985$export$255f53abaee63338 = (strm)=>{
    if ($4be890f3fd768985$var$deflateStateCheck(strm)) return $4be890f3fd768985$var$err(strm, -2);
    strm.total_in = strm.total_out = 0;
    strm.data_type = 2;
    const s = strm.state;
    s.pending = 0;
    s.pending_out = 0;
    if (s.wrap < 0) s.wrap = -s.wrap;
    s.status = s.wrap === 2 ? $4be890f3fd768985$var$GZIP_STATE : s.wrap ? $4be890f3fd768985$var$INIT_STATE : $4be890f3fd768985$var$BUSY_STATE;
    strm.adler = s.wrap === 2 ? 0 : 1;
    s.last_flush = -2;
    $4be890f3fd768985$var$_tr_init(s);
    return 0;
};
var $4be890f3fd768985$export$9953d3666de90afa = (strm)=>{
    const ret = $4be890f3fd768985$export$255f53abaee63338(strm);
    if (ret === 0) $4be890f3fd768985$var$lm_init(strm.state);
    return ret;
};
var $4be890f3fd768985$export$8c111ae313cdee93 = (strm, head)=>{
    if ($4be890f3fd768985$var$deflateStateCheck(strm) || strm.state.wrap !== 2) return -2;
    strm.state.gzhead = head;
    return 0;
};
var $4be890f3fd768985$export$9a474de03d6e692a = (strm, level, method, windowBits, memLevel, strategy, legacyHash)=>{
    if (!strm) return -2;
    let wrap = 1;
    if (level === -1) level = 6;
    if (windowBits < 0) {
        wrap = 0;
        windowBits = -windowBits;
    } else if (windowBits > 15) {
        wrap = 2;
        windowBits -= 16;
    }
    if (memLevel < 1 || memLevel > $4be890f3fd768985$var$MAX_MEM_LEVEL || method !== 8 || windowBits < 8 || windowBits > 15 || level < 0 || level > 9 || strategy < 0 || strategy > 4 || windowBits === 8 && wrap !== 1) return $4be890f3fd768985$var$err(strm, -2);
    if (windowBits === 8) windowBits = 9;
    const s = new $4be890f3fd768985$var$DeflateState();
    strm.state = s;
    s.strm = strm;
    s.status = $4be890f3fd768985$var$INIT_STATE;
    s.wrap = wrap;
    s.gzhead = null;
    s.w_bits = windowBits;
    s.w_size = 1 << s.w_bits;
    s.w_mask = s.w_size - 1;
    s.legacy_hash = legacyHash ? 1 : 0;
    s.hash_bits = memLevel + 7;
    if (!s.legacy_hash && s.hash_bits < 15) s.hash_bits = 15;
    s.hash_size = 1 << s.hash_bits;
    s.hash_mask = s.hash_size - 1;
    s.hash_shift = ~~((s.hash_bits + $4be890f3fd768985$var$MIN_MATCH - 1) / $4be890f3fd768985$var$MIN_MATCH);
    s.window = new Uint8Array(s.w_size * 2);
    s.head = new Uint16Array(s.hash_size);
    s.prev = new Uint16Array(s.w_size);
    s.lit_bufsize = 1 << memLevel + 6;
    s.pending_buf_size = s.lit_bufsize * 4;
    s.pending_buf = new Uint8Array(s.pending_buf_size);
    s.sym_buf = s.lit_bufsize;
    s.sym_end = (s.lit_bufsize - 1) * 3;
    s.level = level;
    s.strategy = strategy;
    s.method = method;
    return $4be890f3fd768985$export$9953d3666de90afa(strm);
};
var $4be890f3fd768985$export$5053e985736b73c8 = (strm, level)=>{
    return $4be890f3fd768985$export$9a474de03d6e692a(strm, level, 8, $4be890f3fd768985$var$MAX_WBITS, $4be890f3fd768985$var$DEF_MEM_LEVEL, 0);
};
var $4be890f3fd768985$export$7f31902a844a95d7 = (strm, flush)=>{
    if ($4be890f3fd768985$var$deflateStateCheck(strm) || flush > 5 || flush < 0) return strm ? $4be890f3fd768985$var$err(strm, -2) : -2;
    const s = strm.state;
    if (!strm.output || strm.avail_in !== 0 && !strm.input || s.status === $4be890f3fd768985$var$FINISH_STATE && flush !== 4) return $4be890f3fd768985$var$err(strm, strm.avail_out === 0 ? -5 : -2);
    const old_flush = s.last_flush;
    s.last_flush = flush;
    if (s.pending !== 0) {
        $4be890f3fd768985$var$flush_pending(strm);
        if (strm.avail_out === 0) {
            s.last_flush = -1;
            return 0;
        }
    } else if (strm.avail_in === 0 && $4be890f3fd768985$var$rank(flush) <= $4be890f3fd768985$var$rank(old_flush) && flush !== 4) return $4be890f3fd768985$var$err(strm, -5);
    if (s.status === $4be890f3fd768985$var$FINISH_STATE && strm.avail_in !== 0) return $4be890f3fd768985$var$err(strm, -5);
    if (s.status === $4be890f3fd768985$var$INIT_STATE && s.wrap === 0) s.status = $4be890f3fd768985$var$BUSY_STATE;
    if (s.status === $4be890f3fd768985$var$INIT_STATE) {
        let header = 8 + (s.w_bits - 8 << 4) << 8;
        let level_flags = -1;
        if (s.strategy >= 2 || s.level < 2) level_flags = 0;
        else if (s.level < 6) level_flags = 1;
        else if (s.level === 6) level_flags = 2;
        else level_flags = 3;
        header |= level_flags << 6;
        if (s.strstart !== 0) header |= $4be890f3fd768985$var$PRESET_DICT;
        header += 31 - header % 31;
        $4be890f3fd768985$var$putShortMSB(s, header);
        if (s.strstart !== 0) {
            $4be890f3fd768985$var$putShortMSB(s, strm.adler >>> 16);
            $4be890f3fd768985$var$putShortMSB(s, strm.adler & 65535);
        }
        strm.adler = 1;
        s.status = $4be890f3fd768985$var$BUSY_STATE;
        $4be890f3fd768985$var$flush_pending(strm);
        if (s.pending !== 0) {
            s.last_flush = -1;
            return 0;
        }
    }
    if (s.status === $4be890f3fd768985$var$GZIP_STATE) {
        strm.adler = 0;
        $4be890f3fd768985$var$put_byte(s, 31);
        $4be890f3fd768985$var$put_byte(s, 139);
        $4be890f3fd768985$var$put_byte(s, 8);
        if (!s.gzhead) {
            $4be890f3fd768985$var$put_byte(s, 0);
            $4be890f3fd768985$var$put_byte(s, 0);
            $4be890f3fd768985$var$put_byte(s, 0);
            $4be890f3fd768985$var$put_byte(s, 0);
            $4be890f3fd768985$var$put_byte(s, 0);
            $4be890f3fd768985$var$put_byte(s, s.level === 9 ? 2 : s.strategy >= 2 || s.level < 2 ? 4 : 0);
            $4be890f3fd768985$var$put_byte(s, $4be890f3fd768985$var$OS_CODE);
            s.status = $4be890f3fd768985$var$BUSY_STATE;
            $4be890f3fd768985$var$flush_pending(strm);
            if (s.pending !== 0) {
                s.last_flush = -1;
                return 0;
            }
        } else {
            $4be890f3fd768985$var$put_byte(s, (s.gzhead.text ? 1 : 0) + (s.gzhead.hcrc ? 2 : 0) + (!s.gzhead.extra ? 0 : 4) + (!s.gzhead.name ? 0 : 8) + (!s.gzhead.comment ? 0 : 16));
            $4be890f3fd768985$var$put_byte(s, s.gzhead.time & 255);
            $4be890f3fd768985$var$put_byte(s, s.gzhead.time >> 8 & 255);
            $4be890f3fd768985$var$put_byte(s, s.gzhead.time >> 16 & 255);
            $4be890f3fd768985$var$put_byte(s, s.gzhead.time >> 24 & 255);
            $4be890f3fd768985$var$put_byte(s, s.level === 9 ? 2 : s.strategy >= 2 || s.level < 2 ? 4 : 0);
            $4be890f3fd768985$var$put_byte(s, s.gzhead.os & 255);
            if (s.gzhead.extra && s.gzhead.extra.length) {
                $4be890f3fd768985$var$put_byte(s, s.gzhead.extra.length & 255);
                $4be890f3fd768985$var$put_byte(s, s.gzhead.extra.length >> 8 & 255);
            }
            if (s.gzhead.hcrc) strm.adler = $4be890f3fd768985$var$crc32(strm.adler, s.pending_buf, s.pending, 0);
            s.gzindex = 0;
            s.status = $4be890f3fd768985$var$EXTRA_STATE;
        }
    }
    if (s.status === $4be890f3fd768985$var$EXTRA_STATE) {
        if (s.gzhead.extra) {
            let beg = s.pending;
            let left = (s.gzhead.extra.length & 65535) - s.gzindex;
            while(s.pending + left > s.pending_buf_size){
                let copy = s.pending_buf_size - s.pending;
                s.pending_buf.set(s.gzhead.extra.subarray(s.gzindex, s.gzindex + copy), s.pending);
                s.pending = s.pending_buf_size;
                if (s.gzhead.hcrc && s.pending > beg) strm.adler = $4be890f3fd768985$var$crc32(strm.adler, s.pending_buf, s.pending - beg, beg);
                s.gzindex += copy;
                $4be890f3fd768985$var$flush_pending(strm);
                if (s.pending !== 0) {
                    s.last_flush = -1;
                    return 0;
                }
                beg = 0;
                left -= copy;
            }
            let gzhead_extra = new Uint8Array(s.gzhead.extra);
            s.pending_buf.set(gzhead_extra.subarray(s.gzindex, s.gzindex + left), s.pending);
            s.pending += left;
            if (s.gzhead.hcrc && s.pending > beg) strm.adler = $4be890f3fd768985$var$crc32(strm.adler, s.pending_buf, s.pending - beg, beg);
            s.gzindex = 0;
        }
        s.status = $4be890f3fd768985$var$NAME_STATE;
    }
    if (s.status === $4be890f3fd768985$var$NAME_STATE) {
        if (s.gzhead.name) {
            let beg = s.pending;
            let val;
            do {
                if (s.pending === s.pending_buf_size) {
                    if (s.gzhead.hcrc && s.pending > beg) strm.adler = $4be890f3fd768985$var$crc32(strm.adler, s.pending_buf, s.pending - beg, beg);
                    $4be890f3fd768985$var$flush_pending(strm);
                    if (s.pending !== 0) {
                        s.last_flush = -1;
                        return 0;
                    }
                    beg = 0;
                }
                if (s.gzindex < s.gzhead.name.length) val = s.gzhead.name.charCodeAt(s.gzindex++) & 255;
                else val = 0;
                $4be890f3fd768985$var$put_byte(s, val);
            }while (val !== 0);
            if (s.gzhead.hcrc && s.pending > beg) strm.adler = $4be890f3fd768985$var$crc32(strm.adler, s.pending_buf, s.pending - beg, beg);
            s.gzindex = 0;
        }
        s.status = $4be890f3fd768985$var$COMMENT_STATE;
    }
    if (s.status === $4be890f3fd768985$var$COMMENT_STATE) {
        if (s.gzhead.comment) {
            let beg = s.pending;
            let val;
            do {
                if (s.pending === s.pending_buf_size) {
                    if (s.gzhead.hcrc && s.pending > beg) strm.adler = $4be890f3fd768985$var$crc32(strm.adler, s.pending_buf, s.pending - beg, beg);
                    $4be890f3fd768985$var$flush_pending(strm);
                    if (s.pending !== 0) {
                        s.last_flush = -1;
                        return 0;
                    }
                    beg = 0;
                }
                if (s.gzindex < s.gzhead.comment.length) val = s.gzhead.comment.charCodeAt(s.gzindex++) & 255;
                else val = 0;
                $4be890f3fd768985$var$put_byte(s, val);
            }while (val !== 0);
            if (s.gzhead.hcrc && s.pending > beg) strm.adler = $4be890f3fd768985$var$crc32(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
        s.status = $4be890f3fd768985$var$HCRC_STATE;
    }
    if (s.status === $4be890f3fd768985$var$HCRC_STATE) {
        if (s.gzhead.hcrc) {
            if (s.pending + 2 > s.pending_buf_size) {
                $4be890f3fd768985$var$flush_pending(strm);
                if (s.pending !== 0) {
                    s.last_flush = -1;
                    return 0;
                }
            }
            $4be890f3fd768985$var$put_byte(s, strm.adler & 255);
            $4be890f3fd768985$var$put_byte(s, strm.adler >> 8 & 255);
            strm.adler = 0;
        }
        s.status = $4be890f3fd768985$var$BUSY_STATE;
        $4be890f3fd768985$var$flush_pending(strm);
        if (s.pending !== 0) {
            s.last_flush = -1;
            return 0;
        }
    }
    if (strm.avail_in !== 0 || s.lookahead !== 0 || flush !== 0 && s.status !== $4be890f3fd768985$var$FINISH_STATE) {
        let bstate = s.level === 0 ? $4be890f3fd768985$var$deflate_stored(s, flush) : s.strategy === 2 ? $4be890f3fd768985$var$deflate_huff(s, flush) : s.strategy === 3 ? $4be890f3fd768985$var$deflate_rle(s, flush) : $4be890f3fd768985$var$configuration_table[s.level].func(s, flush);
        if (bstate === $4be890f3fd768985$var$BS_FINISH_STARTED || bstate === $4be890f3fd768985$var$BS_FINISH_DONE) s.status = $4be890f3fd768985$var$FINISH_STATE;
        if (bstate === $4be890f3fd768985$var$BS_NEED_MORE || bstate === $4be890f3fd768985$var$BS_FINISH_STARTED) {
            if (strm.avail_out === 0) s.last_flush = -1;
            return 0;
        }
        if (bstate === $4be890f3fd768985$var$BS_BLOCK_DONE) {
            if (flush === 1) $4be890f3fd768985$var$_tr_align(s);
            else if (flush !== 5) {
                $4be890f3fd768985$var$_tr_stored_block(s, 0, 0, false);
                if (flush === 3) {
                    /*** CLEAR_HASH(s); ***/ $4be890f3fd768985$var$zero(s.head);
                    if (s.lookahead === 0) {
                        s.strstart = 0;
                        s.block_start = 0;
                        s.insert = 0;
                    }
                }
            }
            $4be890f3fd768985$var$flush_pending(strm);
            if (strm.avail_out === 0) {
                s.last_flush = -1;
                return 0;
            }
        }
    }
    if (flush !== 4) return 0;
    if (s.wrap <= 0) return 1;
    if (s.wrap === 2) {
        $4be890f3fd768985$var$put_byte(s, strm.adler & 255);
        $4be890f3fd768985$var$put_byte(s, strm.adler >> 8 & 255);
        $4be890f3fd768985$var$put_byte(s, strm.adler >> 16 & 255);
        $4be890f3fd768985$var$put_byte(s, strm.adler >> 24 & 255);
        $4be890f3fd768985$var$put_byte(s, strm.total_in & 255);
        $4be890f3fd768985$var$put_byte(s, strm.total_in >> 8 & 255);
        $4be890f3fd768985$var$put_byte(s, strm.total_in >> 16 & 255);
        $4be890f3fd768985$var$put_byte(s, strm.total_in >> 24 & 255);
    } else {
        $4be890f3fd768985$var$putShortMSB(s, strm.adler >>> 16);
        $4be890f3fd768985$var$putShortMSB(s, strm.adler & 65535);
    }
    $4be890f3fd768985$var$flush_pending(strm);
    if (s.wrap > 0) s.wrap = -s.wrap;
    return s.pending !== 0 ? 0 : 1;
};
var $4be890f3fd768985$export$4a19b9c62544309d = (strm)=>{
    if ($4be890f3fd768985$var$deflateStateCheck(strm)) return -2;
    const status = strm.state.status;
    strm.state = null;
    return status === $4be890f3fd768985$var$BUSY_STATE ? $4be890f3fd768985$var$err(strm, -3) : 0;
};
var $4be890f3fd768985$export$48a1819bb9bb6ea9 = (strm, dictionary)=>{
    let dictLength = dictionary.length;
    if ($4be890f3fd768985$var$deflateStateCheck(strm)) return -2;
    const s = strm.state;
    const wrap = s.wrap;
    if (wrap === 2 || wrap === 1 && s.status !== $4be890f3fd768985$var$INIT_STATE || s.lookahead) return -2;
    if (wrap === 1) strm.adler = $4be890f3fd768985$var$adler32(strm.adler, dictionary, dictLength, 0);
    s.wrap = 0;
    if (dictLength >= s.w_size) {
        if (wrap === 0) {
            /*** CLEAR_HASH(s); ***/ $4be890f3fd768985$var$zero(s.head);
            s.strstart = 0;
            s.block_start = 0;
            s.insert = 0;
        }
        let tmpDict = new Uint8Array(s.w_size);
        tmpDict.set(dictionary.subarray(dictLength - s.w_size, dictLength), 0);
        dictionary = tmpDict;
        dictLength = s.w_size;
    }
    const avail = strm.avail_in;
    const next = strm.next_in;
    const input = strm.input;
    strm.avail_in = dictLength;
    strm.next_in = 0;
    strm.input = dictionary;
    $4be890f3fd768985$var$fill_window(s);
    while(s.lookahead >= $4be890f3fd768985$var$MIN_MATCH){
        let str = s.strstart;
        let n = s.lookahead - ($4be890f3fd768985$var$MIN_MATCH - 1);
        do {
            $4be890f3fd768985$var$INSERT_STRING(s, str);
            str++;
        }while (--n);
        s.strstart = str;
        s.lookahead = $4be890f3fd768985$var$MIN_MATCH - 1;
        $4be890f3fd768985$var$fill_window(s);
    }
    s.strstart += s.lookahead;
    s.block_start = s.strstart;
    s.insert = s.lookahead;
    s.lookahead = 0;
    s.match_length = s.prev_length = $4be890f3fd768985$var$MIN_MATCH - 1;
    s.match_available = 0;
    strm.next_in = next;
    strm.input = input;
    strm.avail_in = avail;
    s.wrap = wrap;
    return 0;
};
//#endregion
//#region src/zlib/inffast.mjs
var $4be890f3fd768985$var$BAD$1 = 16209;
var $4be890f3fd768985$var$TYPE$1 = 16191;
function $4be890f3fd768985$var$inflate_fast(strm, start) {
    let _in;
    let last;
    let _out;
    let beg;
    let end;
    let dmax;
    let wsize;
    let whave;
    let wnext;
    let s_window;
    let hold;
    let bits;
    let lcode;
    let dcode;
    let lmask;
    let dmask;
    let here;
    let op;
    let len;
    let dist;
    let from;
    let from_source;
    let input, output;
    const state = strm.state;
    _in = strm.next_in;
    input = strm.input;
    last = _in + (strm.avail_in - 5);
    _out = strm.next_out;
    output = strm.output;
    beg = _out - (start - strm.avail_out);
    end = _out + (strm.avail_out - 257);
    dmax = state.dmax;
    wsize = state.wsize;
    whave = state.whave;
    wnext = state.wnext;
    s_window = state.window;
    hold = state.hold;
    bits = state.bits;
    lcode = state.lencode;
    dcode = state.distcode;
    lmask = (1 << state.lenbits) - 1;
    dmask = (1 << state.distbits) - 1;
    top: do {
        if (bits < 15) {
            hold += input[_in++] << bits;
            bits += 8;
            hold += input[_in++] << bits;
            bits += 8;
        }
        here = lcode[hold & lmask];
        dolen: for(;;){
            op = here >>> 24;
            hold >>>= op;
            bits -= op;
            op = here >>> 16 & 255;
            if (op === 0) output[_out++] = here & 65535;
            else if (op & 16) {
                len = here & 65535;
                op &= 15;
                if (op) {
                    if (bits < op) {
                        hold += input[_in++] << bits;
                        bits += 8;
                    }
                    len += hold & (1 << op) - 1;
                    hold >>>= op;
                    bits -= op;
                }
                if (bits < 15) {
                    hold += input[_in++] << bits;
                    bits += 8;
                    hold += input[_in++] << bits;
                    bits += 8;
                }
                here = dcode[hold & dmask];
                dodist: for(;;){
                    op = here >>> 24;
                    hold >>>= op;
                    bits -= op;
                    op = here >>> 16 & 255;
                    if (op & 16) {
                        dist = here & 65535;
                        op &= 15;
                        if (bits < op) {
                            hold += input[_in++] << bits;
                            bits += 8;
                            if (bits < op) {
                                hold += input[_in++] << bits;
                                bits += 8;
                            }
                        }
                        dist += hold & (1 << op) - 1;
                        if (dist > dmax) {
                            strm.msg = "invalid distance too far back";
                            state.mode = $4be890f3fd768985$var$BAD$1;
                            break top;
                        }
                        hold >>>= op;
                        bits -= op;
                        op = _out - beg;
                        if (dist > op) {
                            op = dist - op;
                            if (op > whave) {
                                if (state.sane) {
                                    strm.msg = "invalid distance too far back";
                                    state.mode = $4be890f3fd768985$var$BAD$1;
                                    break top;
                                }
                            }
                            from = 0;
                            from_source = s_window;
                            if (wnext === 0) {
                                from += wsize - op;
                                if (op < len) {
                                    len -= op;
                                    do output[_out++] = s_window[from++];
                                    while (--op);
                                    from = _out - dist;
                                    from_source = output;
                                }
                            } else if (wnext < op) {
                                from += wsize + wnext - op;
                                op -= wnext;
                                if (op < len) {
                                    len -= op;
                                    do output[_out++] = s_window[from++];
                                    while (--op);
                                    from = 0;
                                    if (wnext < len) {
                                        op = wnext;
                                        len -= op;
                                        do output[_out++] = s_window[from++];
                                        while (--op);
                                        from = _out - dist;
                                        from_source = output;
                                    }
                                }
                            } else {
                                from += wnext - op;
                                if (op < len) {
                                    len -= op;
                                    do output[_out++] = s_window[from++];
                                    while (--op);
                                    from = _out - dist;
                                    from_source = output;
                                }
                            }
                            while(len > 2){
                                output[_out++] = from_source[from++];
                                output[_out++] = from_source[from++];
                                output[_out++] = from_source[from++];
                                len -= 3;
                            }
                            if (len) {
                                output[_out++] = from_source[from++];
                                if (len > 1) output[_out++] = from_source[from++];
                            }
                        } else {
                            from = _out - dist;
                            do {
                                output[_out++] = output[from++];
                                output[_out++] = output[from++];
                                output[_out++] = output[from++];
                                len -= 3;
                            }while (len > 2);
                            if (len) {
                                output[_out++] = output[from++];
                                if (len > 1) output[_out++] = output[from++];
                            }
                        }
                    } else if ((op & 64) === 0) {
                        here = dcode[(here & 65535) + (hold & (1 << op) - 1)];
                        continue dodist;
                    } else {
                        strm.msg = "invalid distance code";
                        state.mode = $4be890f3fd768985$var$BAD$1;
                        break top;
                    }
                    break;
                }
            } else if ((op & 64) === 0) {
                here = lcode[(here & 65535) + (hold & (1 << op) - 1)];
                continue dolen;
            } else if (op & 32) {
                state.mode = $4be890f3fd768985$var$TYPE$1;
                break top;
            } else {
                strm.msg = "invalid literal/length code";
                state.mode = $4be890f3fd768985$var$BAD$1;
                break top;
            }
            break;
        }
    }while (_in < last && _out < end);
    len = bits >> 3;
    _in -= len;
    bits -= len << 3;
    hold &= (1 << bits) - 1;
    strm.next_in = _in;
    strm.next_out = _out;
    strm.avail_in = _in < last ? 5 + (last - _in) : 5 - (_in - last);
    strm.avail_out = _out < end ? 257 + (end - _out) : 257 - (_out - end);
    state.hold = hold;
    state.bits = bits;
}
//#endregion
//#region src/zlib/inftrees.mjs
var $4be890f3fd768985$var$MAXBITS = 15;
var $4be890f3fd768985$var$ENOUGH_LENS$1 = 852;
var $4be890f3fd768985$var$ENOUGH_DISTS$1 = 592;
var $4be890f3fd768985$var$CODES$1 = 0;
var $4be890f3fd768985$var$LENS$1 = 1;
var $4be890f3fd768985$var$DISTS$1 = 2;
var $4be890f3fd768985$var$lbase = new Uint16Array([
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    13,
    15,
    17,
    19,
    23,
    27,
    31,
    35,
    43,
    51,
    59,
    67,
    83,
    99,
    115,
    131,
    163,
    195,
    227,
    258,
    0,
    0
]);
var $4be890f3fd768985$var$lext = new Uint8Array([
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    17,
    17,
    17,
    17,
    18,
    18,
    18,
    18,
    19,
    19,
    19,
    19,
    20,
    20,
    20,
    20,
    21,
    21,
    21,
    21,
    16,
    199,
    75
]);
var $4be890f3fd768985$var$dbase = new Uint16Array([
    1,
    2,
    3,
    4,
    5,
    7,
    9,
    13,
    17,
    25,
    33,
    49,
    65,
    97,
    129,
    193,
    257,
    385,
    513,
    769,
    1025,
    1537,
    2049,
    3073,
    4097,
    6145,
    8193,
    12289,
    16385,
    24577,
    0,
    0
]);
var $4be890f3fd768985$var$dext = new Uint8Array([
    16,
    16,
    16,
    16,
    17,
    17,
    18,
    18,
    19,
    19,
    20,
    20,
    21,
    21,
    22,
    22,
    23,
    23,
    24,
    24,
    25,
    25,
    26,
    26,
    27,
    27,
    28,
    28,
    29,
    29,
    64,
    64
]);
var $4be890f3fd768985$var$inflate_table = (type, lens, lens_index, codes, table, table_index, work, opts)=>{
    const bits = opts.bits;
    let len = 0;
    let sym = 0;
    let min = 0, max = 0;
    let root = 0;
    let curr = 0;
    let drop = 0;
    let left = 0;
    let used = 0;
    let huff = 0;
    let incr;
    let fill;
    let low;
    let mask;
    let next;
    let base = null;
    let match;
    const count = /* @__PURE__ */ new Uint16Array(16);
    const offs = /* @__PURE__ */ new Uint16Array(16);
    let extra = null;
    let here_bits, here_op, here_val;
    for(len = 0; len <= $4be890f3fd768985$var$MAXBITS; len++)count[len] = 0;
    for(sym = 0; sym < codes; sym++)count[lens[lens_index + sym]]++;
    root = bits;
    for(max = $4be890f3fd768985$var$MAXBITS; max >= 1; max--)if (count[max] !== 0) break;
    if (root > max) root = max;
    if (max === 0) {
        table[table_index++] = 20971520;
        table[table_index++] = 20971520;
        opts.bits = 1;
        return 0;
    }
    for(min = 1; min < max; min++)if (count[min] !== 0) break;
    if (root < min) root = min;
    left = 1;
    for(len = 1; len <= $4be890f3fd768985$var$MAXBITS; len++){
        left <<= 1;
        left -= count[len];
        if (left < 0) return -1;
    }
    if (left > 0 && (type === $4be890f3fd768985$var$CODES$1 || max !== 1)) return -1;
    offs[1] = 0;
    for(len = 1; len < $4be890f3fd768985$var$MAXBITS; len++)offs[len + 1] = offs[len] + count[len];
    for(sym = 0; sym < codes; sym++)if (lens[lens_index + sym] !== 0) work[offs[lens[lens_index + sym]]++] = sym;
    if (type === $4be890f3fd768985$var$CODES$1) {
        base = extra = work;
        match = 20;
    } else if (type === $4be890f3fd768985$var$LENS$1) {
        base = $4be890f3fd768985$var$lbase;
        extra = $4be890f3fd768985$var$lext;
        match = 257;
    } else {
        base = $4be890f3fd768985$var$dbase;
        extra = $4be890f3fd768985$var$dext;
        match = 0;
    }
    huff = 0;
    sym = 0;
    len = min;
    next = table_index;
    curr = root;
    drop = 0;
    low = -1;
    used = 1 << root;
    mask = used - 1;
    if (type === $4be890f3fd768985$var$LENS$1 && used > $4be890f3fd768985$var$ENOUGH_LENS$1 || type === $4be890f3fd768985$var$DISTS$1 && used > $4be890f3fd768985$var$ENOUGH_DISTS$1) return 1;
    for(;;){
        here_bits = len - drop;
        if (work[sym] + 1 < match) {
            here_op = 0;
            here_val = work[sym];
        } else if (work[sym] >= match) {
            here_op = extra[work[sym] - match];
            here_val = base[work[sym] - match];
        } else {
            here_op = 96;
            here_val = 0;
        }
        incr = 1 << len - drop;
        fill = 1 << curr;
        min = fill;
        do {
            fill -= incr;
            table[next + (huff >> drop) + fill] = here_bits << 24 | here_op << 16 | here_val | 0;
        }while (fill !== 0);
        incr = 1 << len - 1;
        while(huff & incr)incr >>= 1;
        if (incr !== 0) {
            huff &= incr - 1;
            huff += incr;
        } else huff = 0;
        sym++;
        if (--count[len] === 0) {
            if (len === max) break;
            len = lens[lens_index + work[sym]];
        }
        if (len > root && (huff & mask) !== low) {
            if (drop === 0) drop = root;
            next += min;
            curr = len - drop;
            left = 1 << curr;
            while(curr + drop < max){
                left -= count[curr + drop];
                if (left <= 0) break;
                curr++;
                left <<= 1;
            }
            used += 1 << curr;
            if (type === $4be890f3fd768985$var$LENS$1 && used > $4be890f3fd768985$var$ENOUGH_LENS$1 || type === $4be890f3fd768985$var$DISTS$1 && used > $4be890f3fd768985$var$ENOUGH_DISTS$1) return 1;
            low = huff & mask;
            table[low] = root << 24 | curr << 16 | next - table_index | 0;
        }
    }
    if (huff !== 0) table[next + huff] = len - drop << 24 | 4194304;
    opts.bits = root;
    return 0;
};
//#endregion
//#region src/zlib/inflate.mjs
var $4be890f3fd768985$var$CODES = 0;
var $4be890f3fd768985$var$LENS = 1;
var $4be890f3fd768985$var$DISTS = 2;
var $4be890f3fd768985$var$HEAD = 16180;
var $4be890f3fd768985$var$FLAGS = 16181;
var $4be890f3fd768985$var$TIME = 16182;
var $4be890f3fd768985$var$OS = 16183;
var $4be890f3fd768985$var$EXLEN = 16184;
var $4be890f3fd768985$var$EXTRA = 16185;
var $4be890f3fd768985$var$NAME = 16186;
var $4be890f3fd768985$var$COMMENT = 16187;
var $4be890f3fd768985$var$HCRC = 16188;
var $4be890f3fd768985$var$DICTID = 16189;
var $4be890f3fd768985$var$DICT = 16190;
var $4be890f3fd768985$var$TYPE = 16191;
var $4be890f3fd768985$var$TYPEDO = 16192;
var $4be890f3fd768985$var$STORED = 16193;
var $4be890f3fd768985$var$COPY_ = 16194;
var $4be890f3fd768985$var$COPY = 16195;
var $4be890f3fd768985$var$TABLE = 16196;
var $4be890f3fd768985$var$LENLENS = 16197;
var $4be890f3fd768985$var$CODELENS = 16198;
var $4be890f3fd768985$var$LEN_ = 16199;
var $4be890f3fd768985$var$LEN = 16200;
var $4be890f3fd768985$var$LENEXT = 16201;
var $4be890f3fd768985$var$DIST = 16202;
var $4be890f3fd768985$var$DISTEXT = 16203;
var $4be890f3fd768985$var$MATCH = 16204;
var $4be890f3fd768985$var$LIT = 16205;
var $4be890f3fd768985$var$CHECK = 16206;
var $4be890f3fd768985$var$LENGTH = 16207;
var $4be890f3fd768985$var$DONE = 16208;
var $4be890f3fd768985$var$BAD = 16209;
var $4be890f3fd768985$var$MEM = 16210;
var $4be890f3fd768985$var$SYNC = 16211;
var $4be890f3fd768985$var$ENOUGH_LENS = 852;
var $4be890f3fd768985$var$ENOUGH_DISTS = 592;
var $4be890f3fd768985$var$DEF_WBITS = 15;
var $4be890f3fd768985$var$zswap32 = (q)=>{
    return (q >>> 24 & 255) + (q >>> 8 & 65280) + ((q & 65280) << 8) + ((q & 255) << 24);
};
var $4be890f3fd768985$var$InflateState = class {
    constructor(){
        this.strm = null;
        this.mode = 0;
        this.last = false;
        this.wrap = 0;
        this.havedict = false;
        this.flags = 0;
        this.dmax = 0;
        this.check = 0;
        this.total = 0;
        this.head = null;
        this.wbits = 0;
        this.wsize = 0;
        this.whave = 0;
        this.wnext = 0;
        this.window = null;
        this.hold = 0;
        this.bits = 0;
        this.length = 0;
        this.offset = 0;
        this.extra = 0;
        this.lencode = null;
        this.distcode = null;
        this.lenbits = 0;
        this.distbits = 0;
        this.ncode = 0;
        this.nlen = 0;
        this.ndist = 0;
        this.have = 0;
        this.next = null;
        this.lens = /* @__PURE__ */ new Uint16Array(320);
        this.work = /* @__PURE__ */ new Uint16Array(288);
        this.lendyn = null;
        this.distdyn = null;
        this.sane = 0;
        this.back = 0;
        this.was = 0;
    }
};
var $4be890f3fd768985$var$inflateStateCheck = (strm)=>{
    if (!strm) return 1;
    const state = strm.state;
    if (!state || state.strm !== strm || state.mode < $4be890f3fd768985$var$HEAD || state.mode > $4be890f3fd768985$var$SYNC) return 1;
    return 0;
};
var $4be890f3fd768985$export$f12e2af8f87c1da5 = (strm)=>{
    if ($4be890f3fd768985$var$inflateStateCheck(strm)) return -2;
    const state = strm.state;
    strm.total_in = strm.total_out = state.total = 0;
    strm.msg = "";
    if (state.wrap) strm.adler = state.wrap & 1;
    state.mode = $4be890f3fd768985$var$HEAD;
    state.last = 0;
    state.havedict = 0;
    state.flags = -1;
    state.dmax = 32768;
    state.head = null;
    state.hold = 0;
    state.bits = 0;
    state.lencode = state.lendyn = new Int32Array($4be890f3fd768985$var$ENOUGH_LENS);
    state.distcode = state.distdyn = new Int32Array($4be890f3fd768985$var$ENOUGH_DISTS);
    state.sane = 1;
    state.back = -1;
    return 0;
};
var $4be890f3fd768985$export$c60a8b8515317dcd = (strm)=>{
    if ($4be890f3fd768985$var$inflateStateCheck(strm)) return -2;
    const state = strm.state;
    state.wsize = 0;
    state.whave = 0;
    state.wnext = 0;
    return $4be890f3fd768985$export$f12e2af8f87c1da5(strm);
};
var $4be890f3fd768985$export$f4367844d3474e43 = (strm, windowBits)=>{
    let wrap;
    if ($4be890f3fd768985$var$inflateStateCheck(strm)) return -2;
    const state = strm.state;
    if (windowBits < 0) {
        wrap = 0;
        windowBits = -windowBits;
    } else {
        wrap = (windowBits >> 4) + 5;
        if (windowBits < 48) windowBits &= 15;
    }
    if (windowBits && (windowBits < 8 || windowBits > 15)) return -2;
    if (state.window !== null && state.wbits !== windowBits) state.window = null;
    state.wrap = wrap;
    state.wbits = windowBits;
    return $4be890f3fd768985$export$c60a8b8515317dcd(strm);
};
var $4be890f3fd768985$export$d526fdec59daf3ff = (strm, windowBits)=>{
    if (!strm) return -2;
    const state = new $4be890f3fd768985$var$InflateState();
    strm.state = state;
    state.strm = strm;
    state.window = null;
    state.mode = $4be890f3fd768985$var$HEAD;
    const ret = $4be890f3fd768985$export$f4367844d3474e43(strm, windowBits);
    if (ret !== 0) strm.state = null;
    return ret;
};
var $4be890f3fd768985$export$f14459cdb716263b = (strm)=>{
    return $4be890f3fd768985$export$d526fdec59daf3ff(strm, $4be890f3fd768985$var$DEF_WBITS);
};
var $4be890f3fd768985$var$virgin = true;
var $4be890f3fd768985$var$lenfix, $4be890f3fd768985$var$distfix;
var $4be890f3fd768985$var$fixedtables = (state)=>{
    if ($4be890f3fd768985$var$virgin) {
        $4be890f3fd768985$var$lenfix = /* @__PURE__ */ new Int32Array(512);
        $4be890f3fd768985$var$distfix = /* @__PURE__ */ new Int32Array(32);
        let sym = 0;
        while(sym < 144)state.lens[sym++] = 8;
        while(sym < 256)state.lens[sym++] = 9;
        while(sym < 280)state.lens[sym++] = 7;
        while(sym < 288)state.lens[sym++] = 8;
        $4be890f3fd768985$var$inflate_table($4be890f3fd768985$var$LENS, state.lens, 0, 288, $4be890f3fd768985$var$lenfix, 0, state.work, {
            bits: 9
        });
        sym = 0;
        while(sym < 32)state.lens[sym++] = 5;
        $4be890f3fd768985$var$inflate_table($4be890f3fd768985$var$DISTS, state.lens, 0, 32, $4be890f3fd768985$var$distfix, 0, state.work, {
            bits: 5
        });
        $4be890f3fd768985$var$virgin = false;
    }
    state.lencode = $4be890f3fd768985$var$lenfix;
    state.lenbits = 9;
    state.distcode = $4be890f3fd768985$var$distfix;
    state.distbits = 5;
};
var $4be890f3fd768985$var$updatewindow = (strm, src, end, copy)=>{
    let dist;
    const state = strm.state;
    if (state.window === null) state.window = new Uint8Array(1 << state.wbits);
    if (state.wsize === 0) {
        state.wsize = 1 << state.wbits;
        state.wnext = 0;
        state.whave = 0;
    }
    if (copy >= state.wsize) {
        state.window.set(src.subarray(end - state.wsize, end), 0);
        state.wnext = 0;
        state.whave = state.wsize;
    } else {
        dist = state.wsize - state.wnext;
        if (dist > copy) dist = copy;
        state.window.set(src.subarray(end - copy, end - copy + dist), state.wnext);
        copy -= dist;
        if (copy) {
            state.window.set(src.subarray(end - copy, end), 0);
            state.wnext = copy;
            state.whave = state.wsize;
        } else {
            state.wnext += dist;
            if (state.wnext === state.wsize) state.wnext = 0;
            if (state.whave < state.wsize) state.whave += dist;
        }
    }
    return 0;
};
var $4be890f3fd768985$export$7592c24d798d35ea = (strm, flush)=>{
    let state;
    let input, output;
    let next;
    let put;
    let have, left;
    let hold;
    let bits;
    let _in, _out;
    let copy;
    let from;
    let from_source;
    let here = 0;
    let here_bits, here_op, here_val;
    let last_bits, last_op, last_val;
    let len;
    let ret;
    const hbuf = /* @__PURE__ */ new Uint8Array(4);
    let opts;
    let n;
    const order = new Uint8Array([
        16,
        17,
        18,
        0,
        8,
        7,
        9,
        6,
        10,
        5,
        11,
        4,
        12,
        3,
        13,
        2,
        14,
        1,
        15
    ]);
    if ($4be890f3fd768985$var$inflateStateCheck(strm) || !strm.output || !strm.input && strm.avail_in !== 0) return -2;
    state = strm.state;
    if (state.mode === $4be890f3fd768985$var$TYPE) state.mode = $4be890f3fd768985$var$TYPEDO;
    put = strm.next_out;
    output = strm.output;
    left = strm.avail_out;
    next = strm.next_in;
    input = strm.input;
    have = strm.avail_in;
    hold = state.hold;
    bits = state.bits;
    _in = have;
    _out = left;
    ret = 0;
    inf_leave: for(;;)switch(state.mode){
        case $4be890f3fd768985$var$HEAD:
            if (state.wrap === 0) {
                state.mode = $4be890f3fd768985$var$TYPEDO;
                break;
            }
            while(bits < 16){
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            if (state.wrap & 2 && hold === 35615) {
                if (state.wbits === 0) state.wbits = 15;
                state.check = 0;
                hbuf[0] = hold & 255;
                hbuf[1] = hold >>> 8 & 255;
                state.check = $4be890f3fd768985$var$crc32(state.check, hbuf, 2, 0);
                hold = 0;
                bits = 0;
                state.mode = $4be890f3fd768985$var$FLAGS;
                break;
            }
            if (state.head) state.head.done = false;
            if (!(state.wrap & 1) || (((hold & 255) << 8) + (hold >> 8)) % 31) {
                strm.msg = "incorrect header check";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            if ((hold & 15) !== 8) {
                strm.msg = "unknown compression method";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            hold >>>= 4;
            bits -= 4;
            len = (hold & 15) + 8;
            if (state.wbits === 0) state.wbits = len;
            if (len > 15 || len > state.wbits) {
                strm.msg = "invalid window size";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.dmax = 1 << state.wbits;
            state.flags = 0;
            strm.adler = state.check = 1;
            state.mode = hold & 512 ? $4be890f3fd768985$var$DICTID : $4be890f3fd768985$var$TYPE;
            hold = 0;
            bits = 0;
            break;
        case $4be890f3fd768985$var$FLAGS:
            while(bits < 16){
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            state.flags = hold;
            if ((state.flags & 255) !== 8) {
                strm.msg = "unknown compression method";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            if (state.flags & 57344) {
                strm.msg = "unknown header flags set";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            if (state.head) state.head.text = hold >> 8 & 1;
            if (state.flags & 512 && state.wrap & 4) {
                hbuf[0] = hold & 255;
                hbuf[1] = hold >>> 8 & 255;
                state.check = $4be890f3fd768985$var$crc32(state.check, hbuf, 2, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = $4be890f3fd768985$var$TIME;
        case $4be890f3fd768985$var$TIME:
            while(bits < 32){
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            if (state.head) state.head.time = hold >>> 0;
            if (state.flags & 512 && state.wrap & 4) {
                hbuf[0] = hold & 255;
                hbuf[1] = hold >>> 8 & 255;
                hbuf[2] = hold >>> 16 & 255;
                hbuf[3] = hold >>> 24 & 255;
                state.check = $4be890f3fd768985$var$crc32(state.check, hbuf, 4, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = $4be890f3fd768985$var$OS;
        case $4be890f3fd768985$var$OS:
            while(bits < 16){
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            if (state.head) {
                state.head.xflags = hold & 255;
                state.head.os = hold >> 8;
            }
            if (state.flags & 512 && state.wrap & 4) {
                hbuf[0] = hold & 255;
                hbuf[1] = hold >>> 8 & 255;
                state.check = $4be890f3fd768985$var$crc32(state.check, hbuf, 2, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = $4be890f3fd768985$var$EXLEN;
        case $4be890f3fd768985$var$EXLEN:
            if (state.flags & 1024) {
                while(bits < 16){
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                state.length = hold;
                if (state.head) state.head.extra_len = hold;
                if (state.flags & 512 && state.wrap & 4) {
                    hbuf[0] = hold & 255;
                    hbuf[1] = hold >>> 8 & 255;
                    state.check = $4be890f3fd768985$var$crc32(state.check, hbuf, 2, 0);
                }
                hold = 0;
                bits = 0;
            } else if (state.head) state.head.extra = null;
            state.mode = $4be890f3fd768985$var$EXTRA;
        case $4be890f3fd768985$var$EXTRA:
            if (state.flags & 1024) {
                copy = state.length;
                if (copy > have) copy = have;
                if (copy) {
                    if (state.head) {
                        len = state.head.extra_len - state.length;
                        if (!state.head.extra) state.head.extra = new Uint8Array(state.head.extra_len);
                        state.head.extra.set(input.subarray(next, next + copy), len);
                    }
                    if (state.flags & 512 && state.wrap & 4) state.check = $4be890f3fd768985$var$crc32(state.check, input, copy, next);
                    have -= copy;
                    next += copy;
                    state.length -= copy;
                }
                if (state.length) break inf_leave;
            }
            state.length = 0;
            state.mode = $4be890f3fd768985$var$NAME;
        case $4be890f3fd768985$var$NAME:
            if (state.flags & 2048) {
                if (have === 0) break inf_leave;
                copy = 0;
                do {
                    len = input[next + copy++];
                    if (state.head && len && state.length < 65536) {
                        state.head.name += String.fromCharCode(len);
                        state.length++;
                    }
                }while (len && copy < have);
                if (state.flags & 512 && state.wrap & 4) state.check = $4be890f3fd768985$var$crc32(state.check, input, copy, next);
                have -= copy;
                next += copy;
                if (len) break inf_leave;
            } else if (state.head) state.head.name = null;
            state.length = 0;
            state.mode = $4be890f3fd768985$var$COMMENT;
        case $4be890f3fd768985$var$COMMENT:
            if (state.flags & 4096) {
                if (have === 0) break inf_leave;
                copy = 0;
                do {
                    len = input[next + copy++];
                    if (state.head && len && state.length < 65536) {
                        state.head.comment += String.fromCharCode(len);
                        state.length++;
                    }
                }while (len && copy < have);
                if (state.flags & 512 && state.wrap & 4) state.check = $4be890f3fd768985$var$crc32(state.check, input, copy, next);
                have -= copy;
                next += copy;
                if (len) break inf_leave;
            } else if (state.head) state.head.comment = null;
            state.mode = $4be890f3fd768985$var$HCRC;
        case $4be890f3fd768985$var$HCRC:
            if (state.flags & 512) {
                while(bits < 16){
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                if (state.wrap & 4 && hold !== (state.check & 65535)) {
                    strm.msg = "header crc mismatch";
                    state.mode = $4be890f3fd768985$var$BAD;
                    break;
                }
                hold = 0;
                bits = 0;
            }
            if (state.head) {
                state.head.hcrc = state.flags >> 9 & 1;
                state.head.done = true;
            }
            strm.adler = state.check = 0;
            state.mode = $4be890f3fd768985$var$TYPE;
            break;
        case $4be890f3fd768985$var$DICTID:
            while(bits < 32){
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            strm.adler = state.check = $4be890f3fd768985$var$zswap32(hold);
            hold = 0;
            bits = 0;
            state.mode = $4be890f3fd768985$var$DICT;
        case $4be890f3fd768985$var$DICT:
            if (state.havedict === 0) {
                strm.next_out = put;
                strm.avail_out = left;
                strm.next_in = next;
                strm.avail_in = have;
                state.hold = hold;
                state.bits = bits;
                return 2;
            }
            strm.adler = state.check = 1;
            state.mode = $4be890f3fd768985$var$TYPE;
        case $4be890f3fd768985$var$TYPE:
            if (flush === 5 || flush === 6) break inf_leave;
        case $4be890f3fd768985$var$TYPEDO:
            if (state.last) {
                hold >>>= bits & 7;
                bits -= bits & 7;
                state.mode = $4be890f3fd768985$var$CHECK;
                break;
            }
            while(bits < 3){
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            state.last = hold & 1;
            hold >>>= 1;
            bits -= 1;
            switch(hold & 3){
                case 0:
                    state.mode = $4be890f3fd768985$var$STORED;
                    break;
                case 1:
                    $4be890f3fd768985$var$fixedtables(state);
                    state.mode = $4be890f3fd768985$var$LEN_;
                    if (flush === 6) {
                        hold >>>= 2;
                        bits -= 2;
                        break inf_leave;
                    }
                    break;
                case 2:
                    state.mode = $4be890f3fd768985$var$TABLE;
                    break;
                case 3:
                    strm.msg = "invalid block type";
                    state.mode = $4be890f3fd768985$var$BAD;
            }
            hold >>>= 2;
            bits -= 2;
            break;
        case $4be890f3fd768985$var$STORED:
            hold >>>= bits & 7;
            bits -= bits & 7;
            while(bits < 32){
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            if ((hold & 65535) !== (hold >>> 16 ^ 65535)) {
                strm.msg = "invalid stored block lengths";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.length = hold & 65535;
            hold = 0;
            bits = 0;
            state.mode = $4be890f3fd768985$var$COPY_;
            if (flush === 6) break inf_leave;
        case $4be890f3fd768985$var$COPY_:
            state.mode = $4be890f3fd768985$var$COPY;
        case $4be890f3fd768985$var$COPY:
            copy = state.length;
            if (copy) {
                if (copy > have) copy = have;
                if (copy > left) copy = left;
                if (copy === 0) break inf_leave;
                output.set(input.subarray(next, next + copy), put);
                have -= copy;
                next += copy;
                left -= copy;
                put += copy;
                state.length -= copy;
                break;
            }
            state.mode = $4be890f3fd768985$var$TYPE;
            break;
        case $4be890f3fd768985$var$TABLE:
            while(bits < 14){
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            state.nlen = (hold & 31) + 257;
            hold >>>= 5;
            bits -= 5;
            state.ndist = (hold & 31) + 1;
            hold >>>= 5;
            bits -= 5;
            state.ncode = (hold & 15) + 4;
            hold >>>= 4;
            bits -= 4;
            if (state.nlen > 286 || state.ndist > 30) {
                strm.msg = "too many length or distance symbols";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.have = 0;
            state.mode = $4be890f3fd768985$var$LENLENS;
        case $4be890f3fd768985$var$LENLENS:
            while(state.have < state.ncode){
                while(bits < 3){
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                state.lens[order[state.have++]] = hold & 7;
                hold >>>= 3;
                bits -= 3;
            }
            while(state.have < 19)state.lens[order[state.have++]] = 0;
            state.lencode = state.lendyn;
            state.lenbits = 7;
            opts = {
                bits: state.lenbits
            };
            ret = $4be890f3fd768985$var$inflate_table($4be890f3fd768985$var$CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
            state.lenbits = opts.bits;
            if (ret) {
                strm.msg = "invalid code lengths set";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.have = 0;
            state.mode = $4be890f3fd768985$var$CODELENS;
        case $4be890f3fd768985$var$CODELENS:
            while(state.have < state.nlen + state.ndist){
                for(;;){
                    here = state.lencode[hold & (1 << state.lenbits) - 1];
                    here_bits = here >>> 24;
                    here_op = here >>> 16 & 255;
                    here_val = here & 65535;
                    if (here_bits <= bits) break;
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                if (here_val < 16) {
                    hold >>>= here_bits;
                    bits -= here_bits;
                    state.lens[state.have++] = here_val;
                } else {
                    if (here_val === 16) {
                        n = here_bits + 2;
                        while(bits < n){
                            if (have === 0) break inf_leave;
                            have--;
                            hold += input[next++] << bits;
                            bits += 8;
                        }
                        hold >>>= here_bits;
                        bits -= here_bits;
                        if (state.have === 0) {
                            strm.msg = "invalid bit length repeat";
                            state.mode = $4be890f3fd768985$var$BAD;
                            break;
                        }
                        len = state.lens[state.have - 1];
                        copy = 3 + (hold & 3);
                        hold >>>= 2;
                        bits -= 2;
                    } else if (here_val === 17) {
                        n = here_bits + 3;
                        while(bits < n){
                            if (have === 0) break inf_leave;
                            have--;
                            hold += input[next++] << bits;
                            bits += 8;
                        }
                        hold >>>= here_bits;
                        bits -= here_bits;
                        len = 0;
                        copy = 3 + (hold & 7);
                        hold >>>= 3;
                        bits -= 3;
                    } else {
                        n = here_bits + 7;
                        while(bits < n){
                            if (have === 0) break inf_leave;
                            have--;
                            hold += input[next++] << bits;
                            bits += 8;
                        }
                        hold >>>= here_bits;
                        bits -= here_bits;
                        len = 0;
                        copy = 11 + (hold & 127);
                        hold >>>= 7;
                        bits -= 7;
                    }
                    if (state.have + copy > state.nlen + state.ndist) {
                        strm.msg = "invalid bit length repeat";
                        state.mode = $4be890f3fd768985$var$BAD;
                        break;
                    }
                    while(copy--)state.lens[state.have++] = len;
                }
            }
            if (state.mode === $4be890f3fd768985$var$BAD) break;
            if (state.lens[256] === 0) {
                strm.msg = "invalid code -- missing end-of-block";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.lenbits = 9;
            opts = {
                bits: state.lenbits
            };
            ret = $4be890f3fd768985$var$inflate_table($4be890f3fd768985$var$LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
            state.lenbits = opts.bits;
            if (ret) {
                strm.msg = "invalid literal/lengths set";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.distbits = 6;
            state.distcode = state.distdyn;
            opts = {
                bits: state.distbits
            };
            ret = $4be890f3fd768985$var$inflate_table($4be890f3fd768985$var$DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
            state.distbits = opts.bits;
            if (ret) {
                strm.msg = "invalid distances set";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.mode = $4be890f3fd768985$var$LEN_;
            if (flush === 6) break inf_leave;
        case $4be890f3fd768985$var$LEN_:
            state.mode = $4be890f3fd768985$var$LEN;
        case $4be890f3fd768985$var$LEN:
            if (have >= 6 && left >= 258) {
                strm.next_out = put;
                strm.avail_out = left;
                strm.next_in = next;
                strm.avail_in = have;
                state.hold = hold;
                state.bits = bits;
                $4be890f3fd768985$var$inflate_fast(strm, _out);
                put = strm.next_out;
                output = strm.output;
                left = strm.avail_out;
                next = strm.next_in;
                input = strm.input;
                have = strm.avail_in;
                hold = state.hold;
                bits = state.bits;
                if (state.mode === $4be890f3fd768985$var$TYPE) state.back = -1;
                break;
            }
            state.back = 0;
            for(;;){
                here = state.lencode[hold & (1 << state.lenbits) - 1];
                here_bits = here >>> 24;
                here_op = here >>> 16 & 255;
                here_val = here & 65535;
                if (here_bits <= bits) break;
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            if (here_op && (here_op & 240) === 0) {
                last_bits = here_bits;
                last_op = here_op;
                last_val = here_val;
                for(;;){
                    here = state.lencode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
                    here_bits = here >>> 24;
                    here_op = here >>> 16 & 255;
                    here_val = here & 65535;
                    if (last_bits + here_bits <= bits) break;
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                hold >>>= last_bits;
                bits -= last_bits;
                state.back += last_bits;
            }
            hold >>>= here_bits;
            bits -= here_bits;
            state.back += here_bits;
            state.length = here_val;
            if (here_op === 0) {
                state.mode = $4be890f3fd768985$var$LIT;
                break;
            }
            if (here_op & 32) {
                state.back = -1;
                state.mode = $4be890f3fd768985$var$TYPE;
                break;
            }
            if (here_op & 64) {
                strm.msg = "invalid literal/length code";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.extra = here_op & 15;
            state.mode = $4be890f3fd768985$var$LENEXT;
        case $4be890f3fd768985$var$LENEXT:
            if (state.extra) {
                n = state.extra;
                while(bits < n){
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                state.length += hold & (1 << state.extra) - 1;
                hold >>>= state.extra;
                bits -= state.extra;
                state.back += state.extra;
            }
            state.was = state.length;
            state.mode = $4be890f3fd768985$var$DIST;
        case $4be890f3fd768985$var$DIST:
            for(;;){
                here = state.distcode[hold & (1 << state.distbits) - 1];
                here_bits = here >>> 24;
                here_op = here >>> 16 & 255;
                here_val = here & 65535;
                if (here_bits <= bits) break;
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
            }
            if ((here_op & 240) === 0) {
                last_bits = here_bits;
                last_op = here_op;
                last_val = here_val;
                for(;;){
                    here = state.distcode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
                    here_bits = here >>> 24;
                    here_op = here >>> 16 & 255;
                    here_val = here & 65535;
                    if (last_bits + here_bits <= bits) break;
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                hold >>>= last_bits;
                bits -= last_bits;
                state.back += last_bits;
            }
            hold >>>= here_bits;
            bits -= here_bits;
            state.back += here_bits;
            if (here_op & 64) {
                strm.msg = "invalid distance code";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.offset = here_val;
            state.extra = here_op & 15;
            state.mode = $4be890f3fd768985$var$DISTEXT;
        case $4be890f3fd768985$var$DISTEXT:
            if (state.extra) {
                n = state.extra;
                while(bits < n){
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                state.offset += hold & (1 << state.extra) - 1;
                hold >>>= state.extra;
                bits -= state.extra;
                state.back += state.extra;
            }
            if (state.offset > state.dmax) {
                strm.msg = "invalid distance too far back";
                state.mode = $4be890f3fd768985$var$BAD;
                break;
            }
            state.mode = $4be890f3fd768985$var$MATCH;
        case $4be890f3fd768985$var$MATCH:
            if (left === 0) break inf_leave;
            copy = _out - left;
            if (state.offset > copy) {
                copy = state.offset - copy;
                if (copy > state.whave) {
                    if (state.sane) {
                        strm.msg = "invalid distance too far back";
                        state.mode = $4be890f3fd768985$var$BAD;
                        break;
                    }
                }
                if (copy > state.wnext) {
                    copy -= state.wnext;
                    from = state.wsize - copy;
                } else from = state.wnext - copy;
                if (copy > state.length) copy = state.length;
                from_source = state.window;
            } else {
                from_source = output;
                from = put - state.offset;
                copy = state.length;
            }
            if (copy > left) copy = left;
            left -= copy;
            state.length -= copy;
            do output[put++] = from_source[from++];
            while (--copy);
            if (state.length === 0) state.mode = $4be890f3fd768985$var$LEN;
            break;
        case $4be890f3fd768985$var$LIT:
            if (left === 0) break inf_leave;
            output[put++] = state.length;
            left--;
            state.mode = $4be890f3fd768985$var$LEN;
            break;
        case $4be890f3fd768985$var$CHECK:
            if (state.wrap) {
                while(bits < 32){
                    if (have === 0) break inf_leave;
                    have--;
                    hold |= input[next++] << bits;
                    bits += 8;
                }
                _out -= left;
                strm.total_out += _out;
                state.total += _out;
                if (state.wrap & 4 && _out) strm.adler = state.check = state.flags ? $4be890f3fd768985$var$crc32(state.check, output, _out, put - _out) : $4be890f3fd768985$var$adler32(state.check, output, _out, put - _out);
                _out = left;
                if (state.wrap & 4 && (state.flags ? hold : $4be890f3fd768985$var$zswap32(hold)) !== state.check) {
                    strm.msg = "incorrect data check";
                    state.mode = $4be890f3fd768985$var$BAD;
                    break;
                }
                hold = 0;
                bits = 0;
            }
            state.mode = $4be890f3fd768985$var$LENGTH;
        case $4be890f3fd768985$var$LENGTH:
            if (state.wrap && state.flags) {
                while(bits < 32){
                    if (have === 0) break inf_leave;
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                }
                if (state.wrap & 4 && hold !== (state.total & 4294967295)) {
                    strm.msg = "incorrect length check";
                    state.mode = $4be890f3fd768985$var$BAD;
                    break;
                }
                hold = 0;
                bits = 0;
            }
            state.mode = $4be890f3fd768985$var$DONE;
        case $4be890f3fd768985$var$DONE:
            ret = 1;
            break inf_leave;
        case $4be890f3fd768985$var$BAD:
            ret = -3;
            break inf_leave;
        case $4be890f3fd768985$var$MEM:
            return -4;
        case $4be890f3fd768985$var$SYNC:
        default:
            return -2;
    }
    strm.next_out = put;
    strm.avail_out = left;
    strm.next_in = next;
    strm.avail_in = have;
    state.hold = hold;
    state.bits = bits;
    if (state.wsize || _out !== strm.avail_out && state.mode < $4be890f3fd768985$var$BAD && (state.mode < $4be890f3fd768985$var$CHECK || flush !== 4)) {
        if ($4be890f3fd768985$var$updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) {
            state.mode = $4be890f3fd768985$var$MEM;
            return -4;
        }
    }
    _in -= strm.avail_in;
    _out -= strm.avail_out;
    strm.total_in += _in;
    strm.total_out += _out;
    state.total += _out;
    if (state.wrap & 4 && _out) strm.adler = state.check = state.flags ? $4be890f3fd768985$var$crc32(state.check, output, _out, strm.next_out - _out) : $4be890f3fd768985$var$adler32(state.check, output, _out, strm.next_out - _out);
    strm.data_type = state.bits + (state.last ? 64 : 0) + (state.mode === $4be890f3fd768985$var$TYPE ? 128 : 0) + (state.mode === $4be890f3fd768985$var$LEN_ || state.mode === $4be890f3fd768985$var$COPY_ ? 256 : 0);
    if ((_in === 0 && _out === 0 || flush === 4) && ret === 0) ret = -5;
    return ret;
};
var $4be890f3fd768985$export$4a02909a4a192a2f = (strm)=>{
    if ($4be890f3fd768985$var$inflateStateCheck(strm)) return -2;
    let state = strm.state;
    if (state.window) state.window = null;
    strm.state = null;
    return 0;
};
var $4be890f3fd768985$export$89639357ac7463ba = (strm, head)=>{
    if ($4be890f3fd768985$var$inflateStateCheck(strm)) return -2;
    const state = strm.state;
    if ((state.wrap & 2) === 0) return -2;
    state.head = head;
    head.done = false;
    return 0;
};
var $4be890f3fd768985$export$9dca8a8a96efecd3 = (strm, dictionary)=>{
    const dictLength = dictionary.length;
    let state;
    let dictid;
    let ret;
    if ($4be890f3fd768985$var$inflateStateCheck(strm)) return -2;
    state = strm.state;
    if (state.wrap !== 0 && state.mode !== $4be890f3fd768985$var$DICT) return -2;
    if (state.mode === $4be890f3fd768985$var$DICT) {
        dictid = 1;
        dictid = $4be890f3fd768985$var$adler32(dictid, dictionary, dictLength, 0);
        if (dictid !== state.check) return -3;
    }
    ret = $4be890f3fd768985$var$updatewindow(strm, dictionary, dictLength, dictLength);
    if (ret) {
        state.mode = $4be890f3fd768985$var$MEM;
        return -4;
    }
    state.havedict = 1;
    return 0;
};
//#endregion
//#region src/zlib/zstream.mjs
var $4be890f3fd768985$export$957e36ef248af523 = class {
    constructor(){
        this.input = null;
        this.next_in = 0;
        this.avail_in = 0;
        this.total_in = 0;
        this.output = null;
        this.next_out = 0;
        this.avail_out = 0;
        this.total_out = 0;
        this.msg = "";
        this.state = null;
        this.data_type = 2;
        this.adler = 0;
    }
};
//#endregion
//#region src/zlib/gzheader.mjs
var $4be890f3fd768985$export$2d9f2375a9e6f4d2 = class {
    constructor(){
        this.text = 0;
        this.time = 0;
        this.xflags = 0;
        this.os = 0;
        this.extra = null;
        this.extra_len = 0;
        this.name = "";
        this.comment = "";
        this.hcrc = 0;
        this.done = false;
    }
};
//#endregion
//#region src/utils.ts
var $4be890f3fd768985$var$flattenChunks = (chunks)=>{
    const result = new Uint8Array(chunks.reduce((len, chunk)=>len + chunk.length, 0));
    let pos = 0;
    for (const chunk of chunks){
        result.set(chunk, pos);
        pos += chunk.length;
    }
    return result;
};
//#endregion
//#region src/deflate.ts
var $4be890f3fd768985$var$toString$1 = Object.prototype.toString;
var $4be890f3fd768985$var$defaultOptions$1 = {
    level: -1,
    chunkSize: 16384,
    windowBits: 15,
    memLevel: 8,
    strategy: 0,
    raw: false,
    gzip: false,
    legacyHash: false,
    dictionary: /* @__PURE__ */ new Uint8Array(0)
};
/**
* Generic JS-style wrapper for zlib calls. If you don't need
* streaming behaviour, use the simpler functions {@link deflate},
* {@link deflateRaw} and {@link gzip}.
*/ var $4be890f3fd768985$export$ae157b6234afe138 = class {
    options;
    /**
	* Error code after deflate finishes. {@link Z_OK} on success.
	* You will not need it in real life, because deflate errors
	* are possible only on wrong options or bad custom `onData` / `onEnd`
	* handlers.
	*/ err;
    /** Error message, if {@link Deflate.err} is not {@link Z_OK}. */ msg;
    ended;
    started;
    /**
	* Chunks of output data, if {@link Deflate.onData} not overridden.
	* @internal
	*/ chunks;
    strm;
    /**
	* Compressed result, generated by default {@link Deflate.onData}
	* and {@link Deflate.onEnd} handlers. Filled after you push last chunk
	* (call {@link Deflate.push} with {@link Z_FINISH} / `true` param).
	*/ result;
    /**
	* Creates a new deflator instance with the specified params. Throws an
	* exception on bad params. See {@link DeflateOptions} for the list of
	* supported options.
	*
	* @example
	* ```javascript
	* import { Deflate } from 'pako'
	*
	* const chunk1 = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9])
	* const chunk2 = new Uint8Array([10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
	*
	* const deflate = new Deflate({ level: 3 })
	*
	* deflate.push(chunk1, false)
	* deflate.push(chunk2, true)  // true -> last chunk
	*
	* if (deflate.err) throw new Error(deflate.err)
	*
	* console.log(deflate.result)
	* ```
	*/ constructor(options = {}){
        this.options = Object.assign({}, $4be890f3fd768985$var$defaultOptions$1, options);
        const opt = this.options;
        if (opt.raw && opt.windowBits > 0) opt.windowBits = -opt.windowBits;
        else if (opt.gzip && opt.windowBits > 0 && opt.windowBits < 16) opt.windowBits += 16;
        this.err = 0;
        this.msg = "";
        this.ended = false;
        this.started = false;
        this.chunks = [];
        this.result = /* @__PURE__ */ new Uint8Array(0);
        this.strm = new $4be890f3fd768985$export$957e36ef248af523();
        this.strm.avail_out = 0;
        let status = $4be890f3fd768985$export$9a474de03d6e692a(this.strm, opt.level, 8, opt.windowBits, opt.memLevel, opt.strategy, opt.legacyHash);
        if (status !== 0) throw new Error($4be890f3fd768985$var$messages_default[status]);
        if ($4be890f3fd768985$var$toString$1.call(opt.dictionary) === "[object ArrayBuffer]") opt.dictionary = new Uint8Array(opt.dictionary);
        const dictionary = opt.dictionary;
        if (dictionary.length) {
            if (opt.gzip) throw new Error("dictionary is not supported with gzip");
            status = $4be890f3fd768985$export$48a1819bb9bb6ea9(this.strm, dictionary);
            if (status !== 0) throw new Error($4be890f3fd768985$var$messages_default[status]);
        }
    }
    /**
	* Sends input data to the deflate pipe, generating {@link Deflate.onData} calls
	* with new compressed chunks. Returns `true` on success. The last data block must
	* have `flush_mode` {@link Z_FINISH} (or `true`). That will flush the internal
	* pending buffers and call {@link Deflate.onEnd}.
	*
	* On failure, calls {@link Deflate.onEnd} with the error code and returns false.
	*
	* @param data input data. Strings will be converted to utf8 byte sequence.
	* @param flush_mode 0..6 for corresponding {@link Z_NO_FLUSH}..{@link Z_TREES} modes.
	*   See constants. Skipped or `false` means {@link Z_NO_FLUSH}, `true` means {@link Z_FINISH}.
	*
	* @example
	* ```javascript
	* push(chunk, false) // push one of data chunks
	* ...
	* push(chunk, true)  // push last chunk
	* ```
	*/ push(data, flush_mode = false) {
        const strm = this.strm;
        const chunkSize = this.options.chunkSize;
        let status;
        let _flush_mode;
        if (this.ended) return false;
        if (typeof flush_mode === "number") _flush_mode = flush_mode;
        else _flush_mode = flush_mode === true ? 4 : 0;
        if (typeof data === "string") strm.input = new TextEncoder().encode(data);
        else if ($4be890f3fd768985$var$toString$1.call(data) === "[object ArrayBuffer]") strm.input = new Uint8Array(data);
        else strm.input = data;
        strm.next_in = 0;
        strm.avail_in = strm.input.length;
        if (!this.started) {
            this.started = true;
            this.onStart(strm);
        }
        for(;;){
            if (strm.avail_out === 0) {
                strm.output = new Uint8Array(chunkSize);
                strm.next_out = 0;
                strm.avail_out = chunkSize;
            }
            if ((_flush_mode === 2 || _flush_mode === 3) && strm.avail_out <= 6) {
                this.onData(strm.output.subarray(0, strm.next_out));
                strm.avail_out = 0;
                continue;
            }
            status = $4be890f3fd768985$export$7f31902a844a95d7(strm, _flush_mode);
            if (status === -2) break;
            if (status === 1) {
                if (strm.next_out > 0) this.onData(strm.output.subarray(0, strm.next_out));
                status = $4be890f3fd768985$export$4a19b9c62544309d(this.strm);
                break;
            }
            if (strm.avail_out === 0) {
                this.onData(strm.output);
                continue;
            }
            if (_flush_mode > 0 && strm.next_out > 0) {
                this.onData(strm.output.subarray(0, strm.next_out));
                strm.avail_out = 0;
                continue;
            }
            if (strm.avail_in === 0) return true;
        }
        this.err = status;
        this.msg = strm.msg || $4be890f3fd768985$var$messages_default[status];
        this.ended = true;
        this.onEnd(status);
        return status === 0;
    }
    /**
	* Called once before the first low-level deflate call.
	*/ onStart(strm) {}
    /**
	* By default, stores data blocks in the {@link Deflate.chunks} property and glues
	* them in {@link Deflate.onEnd}. Override this handler if you need another behaviour.
	*/ onData(chunk) {
        this.chunks.push(chunk);
    }
    /**
	* Called once after you tell deflate that the input stream is
	* complete ({@link Z_FINISH}). By default, joins the collected {@link Deflate.chunks}
	* into the {@link Deflate.result} property.
	*
	* @param status deflate status. {@link Z_OK} on success, other if not.
	*/ onEnd(status) {
        if (status === 0) this.result = $4be890f3fd768985$var$flattenChunks(this.chunks);
        this.chunks = [];
    }
};
/**
* Compress `data` with deflate algorithm and `options`.
* See {@link DeflateOptions} for the list of supported options.
*
* @example
* ```javascript
* import { deflate } from 'pako'
*
* const data = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9])
*
* console.log(deflate(data))
* ```
*/ function $4be890f3fd768985$export$2316623ecd1285ab(input, options = {}) {
    const deflator = new $4be890f3fd768985$export$ae157b6234afe138(options);
    deflator.push(input, true);
    if (deflator.err) throw new Error(deflator.msg);
    return deflator.result;
}
/**
* The same as {@link deflate}, but creates raw data without a wrapper
* (header and adler32 crc).
*/ function $4be890f3fd768985$export$e95d6a8f69fb340a(input, options = {}) {
    return $4be890f3fd768985$export$2316623ecd1285ab(input, Object.assign({}, options, {
        raw: true
    }));
}
/**
* The same as {@link deflate}, but creates a gzip wrapper instead of
* a deflate one.
*/ function $4be890f3fd768985$export$69f0ea7cf3a331a8(input, options = {}) {
    return $4be890f3fd768985$export$2316623ecd1285ab(input, Object.assign({}, options, {
        gzip: true
    }));
}
//#endregion
//#region src/inflate.ts
var $4be890f3fd768985$var$toString = Object.prototype.toString;
var $4be890f3fd768985$var$defaultOptions = {
    chunkSize: 65536,
    windowBits: 15,
    raw: false,
    dictionary: /* @__PURE__ */ new Uint8Array(0)
};
/**
* Generic JS-style wrapper for zlib calls. If you don't need
* streaming behaviour, use the simpler functions {@link inflate}
* and {@link inflateRaw}.
*/ var $4be890f3fd768985$export$d1de70a877d6e43c = class {
    options;
    /**
	* Error code after inflate finishes. {@link Z_OK} on success.
	* Should be checked when broken data is possible.
	*/ err;
    /** Error message, if {@link Inflate.err} is not {@link Z_OK}. */ msg;
    /**
	* `true` once the compressed stream has ended. A stream may end before the
	* caller's data does (trailing bytes), so check this to know when to stop
	* pushing - further {@link Inflate.push} calls are no-ops.
	*/ ended;
    started;
    /**
	* Chunks of output data, if {@link Inflate.onData} not overridden.
	* @internal
	*/ chunks;
    strm;
    /**
	* Uncompressed result, generated by default {@link Inflate.onData}
	* and {@link Inflate.onEnd} handlers. Filled after you push last chunk
	* (call {@link Inflate.push} with {@link Z_FINISH} / `true` param).
	*/ result;
    /**
	* Creates a new inflator instance with the specified params. Throws an
	* exception on bad params. See {@link InflateOptions} for the list of
	* supported options.
	*
	* By default, when no options are set, the deflate/gzip data format is
	* autodetected via the wrapper header.
	*
	* @example
	* ```javascript
	* import { Inflate } from 'pako'
	*
	* const chunk1 = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9])
	* const chunk2 = new Uint8Array([10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
	*
	* const inflate = new Inflate({ level: 3 })
	*
	* inflate.push(chunk1, false)
	* inflate.push(chunk2, true)  // true -> last chunk
	*
	* if (inflate.err) throw new Error(inflate.err)
	*
	* console.log(inflate.result)
	* ```
	*/ constructor(options = {}){
        this.options = Object.assign({}, $4be890f3fd768985$var$defaultOptions, options);
        const opt = this.options;
        if (opt.raw && opt.windowBits >= 0 && opt.windowBits < 16) {
            opt.windowBits = -opt.windowBits;
            if (opt.windowBits === 0) opt.windowBits = -15;
        }
        if (opt.windowBits >= 0 && opt.windowBits < 16 && !options.windowBits) opt.windowBits += 32;
        if (opt.windowBits > 15 && opt.windowBits < 48) {
            if ((opt.windowBits & 15) === 0) opt.windowBits |= 15;
        }
        this.err = 0;
        this.msg = "";
        this.ended = false;
        this.started = false;
        this.chunks = [];
        this.result = /* @__PURE__ */ new Uint8Array(0);
        this.strm = new $4be890f3fd768985$export$957e36ef248af523();
        this.strm.avail_out = 0;
        let status = $4be890f3fd768985$export$d526fdec59daf3ff(this.strm, opt.windowBits);
        if (status !== 0) throw new Error($4be890f3fd768985$var$messages_default[status]);
        if ($4be890f3fd768985$var$toString.call(opt.dictionary) === "[object ArrayBuffer]") opt.dictionary = new Uint8Array(opt.dictionary);
        const dictionary = opt.dictionary;
        if (opt.raw && dictionary.length) {
            status = $4be890f3fd768985$export$9dca8a8a96efecd3(this.strm, dictionary);
            if (status !== 0) throw new Error($4be890f3fd768985$var$messages_default[status]);
        }
    }
    /**
	* Sends input data to the inflate pipe, generating {@link Inflate.onData} calls
	* with new output chunks. Returns `true` on success. If end of stream is
	* detected, {@link Inflate.onEnd} will be called.
	*
	* `flush_mode` is not needed for normal operation, because end of stream
	* is detected automatically. Pass {@link Z_SYNC_FLUSH} to force the decoder
	* to emit all currently available output — handy when you need to decode
	* data frame-by-frame from a long-running stream.
	*
	* On failure, calls {@link Inflate.onEnd} with the error code and returns false.
	*
	* Once the stream has ended (a compressed stream may end before your data
	* does), further `push` calls are no-ops and return whether the decode
	* finished successfully. The final outcome is in {@link Inflate.result},
	* {@link Inflate.err} and {@link Inflate.msg}.
	*
	* @param flush_mode 0..6 for corresponding {@link Z_NO_FLUSH}..{@link Z_TREES}
	*   flush modes. See constants. Skipped or `false` means {@link Z_NO_FLUSH},
	*   `true` means {@link Z_FINISH}.
	*
	* @example
	* ```javascript
	* push(chunk, false) // push one of data chunks
	* ...
	* push(chunk, true)  // push last chunk
	* ```
	*/ push(data, flush_mode = false) {
        const strm = this.strm;
        const chunkSize = this.options.chunkSize;
        let status;
        let _flush_mode;
        let last_avail_out;
        if (this.ended) return this.err === 0;
        if (typeof flush_mode === "number") _flush_mode = flush_mode;
        else _flush_mode = flush_mode === true ? 4 : 0;
        if ($4be890f3fd768985$var$toString.call(data) === "[object ArrayBuffer]") strm.input = new Uint8Array(data);
        else strm.input = data;
        strm.next_in = 0;
        strm.avail_in = strm.input.length;
        if (!this.started) {
            this.started = true;
            this.onStart(strm);
        }
        for(;;){
            if (strm.avail_out === 0) {
                strm.output = new Uint8Array(chunkSize);
                strm.next_out = 0;
                strm.avail_out = chunkSize;
            }
            status = $4be890f3fd768985$export$7592c24d798d35ea(strm, _flush_mode);
            if (status === 2) {
                const dictionary = this.options.dictionary;
                if (dictionary.length) {
                    status = $4be890f3fd768985$export$9dca8a8a96efecd3(strm, dictionary);
                    if (status === 0) status = $4be890f3fd768985$export$7592c24d798d35ea(strm, _flush_mode);
                    else if (status === -3) status = 2;
                }
            }
            while(strm.avail_in > 0 && status === 1 && strm.state.wrap & 2 && strm.state.flags !== 0 && strm.input[strm.next_in] !== 0){
                $4be890f3fd768985$export$c60a8b8515317dcd(strm);
                status = $4be890f3fd768985$export$7592c24d798d35ea(strm, _flush_mode);
            }
            if (status === -2 || status === -3 || status === 2 || status === -4) break;
            last_avail_out = strm.avail_out;
            if (strm.next_out) {
                if (strm.avail_out === 0 || status === 1 || _flush_mode > 0) {
                    this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out));
                    strm.avail_out = 0;
                    strm.next_out = 0;
                }
            }
            if ((status === 0 || status === -5) && last_avail_out === 0) continue;
            if (status === 1) {
                status = $4be890f3fd768985$export$4a02909a4a192a2f(this.strm);
                break;
            }
            if (strm.avail_in === 0) {
                if (_flush_mode === 4) {
                    status = $4be890f3fd768985$export$4a02909a4a192a2f(this.strm);
                    if (status === 0) status = -5;
                    break;
                }
                return true;
            }
        }
        this.err = status;
        this.msg = strm.msg || $4be890f3fd768985$var$messages_default[status];
        this.ended = true;
        this.onEnd(status);
        return status === 0;
    }
    /**
	* Called once before the first low-level inflate call.
	*
	* Override this handler to attach low-level inflate state, for example to read
	* gzip header metadata:
	*
	* ```javascript
	* import { Inflate, GZheader, zlibInflateGetHeader } from 'pako'
	*
	* const inflator = new Inflate()
	*
	* inflator.onStart = function (strm) {
	*   this.header = new GZheader()
	*   zlibInflateGetHeader(strm, this.header)
	* }
	*
	* inflator.push(data, true)
	* console.log(inflator.header.name)
	* ```
	*/ onStart(strm) {}
    /**
	* By default, stores data blocks in the {@link Inflate.chunks} property and glues
	* them in {@link Inflate.onEnd}. Override this handler if you need another behaviour.
	*
	* @param chunk output data.
	*/ onData(chunk) {
        this.chunks.push(chunk);
    }
    /**
	* Called after you tell inflate that the input stream is
	* complete ({@link Z_FINISH}). By default, joins the collected {@link Inflate.chunks},
	* frees memory and fills the {@link Inflate.result} property.
	*
	* @param status inflate status. {@link Z_OK} on success, other if not.
	*/ onEnd(status) {
        if (status === 0) this.result = $4be890f3fd768985$var$flattenChunks(this.chunks);
        this.chunks = [];
    }
};
/**
* One-shot inflate decompress. Autodetects `gzip`/`zlib`
* format via the wrapper header — so {@link ungzip} is just a convenience alias of
* this function. See {@link InflateOptions} for zlib options. Set
* `toText: true` to decode the result as UTF-8 text.
*
* @example
* ```javascript
* import { deflate, inflate } from 'pako'
*
* const input = deflate(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9]))
* let output
*
* try {
*   output = inflate(input)
* } catch (err) {
*   console.log(err)
* }
* ```
*/ function $4be890f3fd768985$export$cae1ce83fe4a1782(input, options = {}) {
    const inflator = new $4be890f3fd768985$export$d1de70a877d6e43c(options);
    inflator.push(input, true);
    if (inflator.err) throw new Error(inflator.msg);
    const result = inflator.result;
    return options.toText ? new TextDecoder().decode(result) : result;
}
/**
* The same as {@link inflate}, but consumes raw data without a wrapper
* (header and adler32 crc).
*/ function $4be890f3fd768985$export$d0f0aa2d05c905c5(input, options = {}) {
    return $4be890f3fd768985$export$cae1ce83fe4a1782(input, {
        ...options,
        raw: true
    });
}



/** Largest block the flasher stub accepts (16 KiB). */ const $2195021028de7edd$var$STUB_BLOCK_SIZE = 0x4000;
/** Largest block a ROM loader accepts (1 KiB). */ const $2195021028de7edd$var$ROM_BLOCK_SIZE = 0x400;
/**
 * Block size follows the connection. A caller-chosen default sent stub-sized
 * blocks over a ROM link.
 * @param esp
 */ function $2195021028de7edd$var$blockSizeFor(esp) {
    return esp.connectionMode === "stub" ? $2195021028de7edd$var$STUB_BLOCK_SIZE : $2195021028de7edd$var$ROM_BLOCK_SIZE;
}
function $2195021028de7edd$var$padTo4(data) {
    const remainder = data.length % 4;
    if (remainder === 0) return data;
    const padded = new Uint8Array(data.length + (4 - remainder)).fill(0xff);
    padded.set(data);
    return padded;
}
async function $2195021028de7edd$export$1695ffb74a8a804d(esp, addrData, options = {}) {
    var _a, _b;
    const { module: module, exports: exports, scratch: scratch, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    const compress = (_a = options.compress) !== null && _a !== void 0 ? _a : false;
    const skipVerify = (_b = options.skipVerify) !== null && _b !== void 0 ? _b : false;
    const blockSize = $2195021028de7edd$var$blockSizeFor(esp);
    const prepared = addrData.map(({ address: address, data: data })=>{
        const image = $2195021028de7edd$var$padTo4(data);
        const payload = compress ? (0, $4be890f3fd768985$export$2316623ecd1285ab)(image) : image;
        return {
            address: address,
            image: image,
            payload: payload
        };
    });
    const totalBytes = prepared.reduce((sum, image)=>sum + image.payload.length, 0);
    const staging = scratch.payloadBuffer(blockSize);
    let bytesWrittenTotal = 0;
    for (const image of prepared){
        const { address: address, payload: payload } = image;
        const where = `0x${address.toString(16)}`;
        if (compress) (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashDeflateStart(loader, {
            offset: address,
            imageSize: image.image.length,
            compressedSize: payload.length,
            blockSize: blockSize
        }), `writeFlash deflate start @ ${where}`);
        else (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashStart(loader, {
            offset: address,
            imageSize: image.image.length,
            blockSize: blockSize,
            skipVerify: skipVerify
        }), `writeFlash start @ ${where}`);
        const write = compress ? exports.flashDeflateWrite : exports.flashWrite;
        for(let offset = 0; offset < payload.length; offset += blockSize){
            const currentBlockSize = Math.min(blockSize, payload.length - offset);
            module.HEAPU8.set(payload.subarray(offset, offset + currentBlockSize), staging);
            (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await write(loader, staging, currentBlockSize), `writeFlash block @ ${where}+${offset}`);
            bytesWrittenTotal += currentBlockSize;
            if (options.onProgress && totalBytes > 0) options.onProgress(bytesWrittenTotal / totalBytes * 100, bytesWrittenTotal, totalBytes);
        }
        if (compress) (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashDeflateFinish(loader), `writeFlash deflate finish @ ${where}`);
        else (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashFinish(loader), `writeFlash finish @ ${where}`);
    }
}


/** Flash sector size used by esptool when checking Intel HEX regions for overlap. */ const $72241dbd916138bd$var$FLASH_SECTOR_SIZE = 0x1000;
/**
 * Parse one Intel HEX line.
 * @param {string} line Trimmed record, including the leading colon.
 * @param {number} lineNumber 1-based line number for error messages.
 * @returns {HexRecord} Decoded record. The checksum is verified.
 */ function $72241dbd916138bd$var$parseRecord(line, lineNumber) {
    if (!line.startsWith(":")) throw new Error(`Intel HEX line ${lineNumber} does not start with ':'`);
    const raw = line.slice(1);
    if (raw.length < 10 || raw.length % 2 !== 0 || !/^[0-9A-Fa-f]+$/.test(raw)) throw new Error(`Intel HEX line ${lineNumber} is not a valid record`);
    const bytes = new Uint8Array(raw.length / 2);
    for(let i = 0; i < bytes.length; i++)bytes[i] = parseInt(raw.slice(i * 2, i * 2 + 2), 16);
    const length = bytes[0];
    if (bytes.length !== length + 5) throw new Error(`Intel HEX line ${lineNumber} length does not match the record`);
    let sum = 0;
    for(let i = 0; i < bytes.length; i++)sum = sum + bytes[i] & 0xff;
    if (sum !== 0) throw new Error(`Intel HEX checksum mismatch at line ${lineNumber}`);
    return {
        type: bytes[3],
        offset: bytes[1] << 8 | bytes[2],
        data: bytes.slice(4, 4 + length)
    };
}
/**
 * Group populated addresses into contiguous regions, matching esptool's gap split.
 * @param {Map<number, number>} bytes Address to byte value. Keys are unique.
 * @returns {IntelHexSegment[]} Regions in ascending address order.
 */ function $72241dbd916138bd$var$segmentsFromMap(bytes) {
    if (bytes.size === 0) return [];
    const addresses = Array.from(bytes.keys()).sort((a, b)=>a - b);
    const segments = [];
    let rangeStart = addresses[0];
    let previous = addresses[0];
    const pushRange = (start, endInclusive)=>{
        const data = new Uint8Array(endInclusive - start + 1);
        for(let i = 0; i < data.length; i++){
            const value = bytes.get(start + i);
            if (value === undefined) throw new Error(`Intel HEX internal error: missing byte at 0x${(start + i).toString(16)}`);
            data[i] = value;
        }
        segments.push({
            address: start,
            data: data
        });
    };
    for(let i = 1; i < addresses.length; i++){
        const address = addresses[i];
        if (address !== previous + 1) {
            pushRange(rangeStart, previous);
            rangeStart = address;
        }
        previous = address;
    }
    pushRange(rangeStart, previous);
    return segments;
}
/**
 * Copy fast-path segments into a single buffer each.
 * @param {PendingSegment[]} segments Segments built by appending contiguous records.
 * @returns {IntelHexSegment[]} Concrete regions.
 */ function $72241dbd916138bd$var$finalizeSegments(segments) {
    return segments.map((segment)=>{
        const data = new Uint8Array(segment.length);
        let offset = 0;
        for (const part of segment.parts){
            data.set(part, offset);
            offset += part.length;
        }
        return {
            address: segment.address,
            data: data
        };
    });
}
/**
 * Reject regions whose 4 KiB erase sectors overlap, matching esptool's address/file check.
 * A hole inside one sector cannot be preserved: the stub erases that whole sector.
 * @param {IntelHexSegment[]} segments Regions in ascending address order.
 * @returns {void}
 */ function $72241dbd916138bd$var$assertNoSectorOverlap(segments) {
    let occupiedUntil = 0;
    for (const segment of segments){
        const sectorStart = segment.address & ~($72241dbd916138bd$var$FLASH_SECTOR_SIZE - 1);
        const sectorEnd = (segment.address + segment.data.length + $72241dbd916138bd$var$FLASH_SECTOR_SIZE - 1 & ~($72241dbd916138bd$var$FLASH_SECTOR_SIZE - 1)) - 1;
        if (sectorStart < occupiedUntil) throw new Error(`Detected overlap at address: 0x${segment.address.toString(16)} ` + `(regions share a ${$72241dbd916138bd$var$FLASH_SECTOR_SIZE} byte flash sector)`);
        occupiedUntil = sectorEnd;
    }
}
function $72241dbd916138bd$export$92eff444b2bc371b(input) {
    const text = typeof input === "string" ? input : new TextDecoder().decode(input);
    const lines = text.split(/\r\n|\n|\r/);
    const segments = [];
    let randomBytes = null;
    let base = 0;
    let sawEof = false;
    const spillToMap = ()=>{
        if (randomBytes) return randomBytes;
        const map = new Map();
        for (const segment of segments){
            let address = segment.address;
            for (const part of segment.parts){
                for(let i = 0; i < part.length; i++)map.set(address + i, part[i]);
                address += part.length;
            }
        }
        segments.length = 0;
        randomBytes = map;
        return map;
    };
    const writeData = (address, data)=>{
        if (data.length === 0) return;
        if (randomBytes) {
            for(let i = 0; i < data.length; i++)randomBytes.set(address + i, data[i]);
            return;
        }
        const last = segments[segments.length - 1];
        if (!last) {
            segments.push({
                address: address,
                parts: [
                    data
                ],
                length: data.length
            });
            return;
        }
        const lastEnd = last.address + last.length;
        if (address === lastEnd) {
            last.parts.push(data);
            last.length += data.length;
            return;
        }
        if (address > lastEnd) {
            segments.push({
                address: address,
                parts: [
                    data
                ],
                length: data.length
            });
            return;
        }
        const map = spillToMap();
        for(let i = 0; i < data.length; i++)map.set(address + i, data[i]);
    };
    for(let i = 0; i < lines.length; i++){
        const line = lines[i].trim();
        if (line.length === 0) continue;
        if (sawEof) throw new Error(`Intel HEX data after end-of-file record at line ${i + 1}`);
        const record = $72241dbd916138bd$var$parseRecord(line, i + 1);
        switch(record.type){
            case 0x00:
                writeData(base + record.offset, record.data);
                break;
            case 0x01:
                sawEof = true;
                break;
            case 0x02:
                {
                    if (record.data.length !== 2) throw new Error(`Intel HEX extended segment address at line ${i + 1} must be 2 bytes`);
                    const segment = record.data[0] << 8 | record.data[1];
                    base = segment << 4;
                    break;
                }
            case 0x03:
            case 0x05:
                break;
            case 0x04:
                {
                    if (record.data.length !== 2) throw new Error(`Intel HEX extended linear address at line ${i + 1} must be 2 bytes`);
                    const upper = record.data[0] << 8 | record.data[1];
                    base = upper << 16;
                    break;
                }
            default:
                throw new Error(`Intel HEX unsupported record type 0x${record.type.toString(16)} at line ${i + 1}`);
        }
    }
    const built = randomBytes ? $72241dbd916138bd$var$segmentsFromMap(randomBytes) : $72241dbd916138bd$var$finalizeSegments(segments);
    $72241dbd916138bd$var$assertNoSectorOverlap(built);
    return built;
}



async function $ab281c7fc44d0ebe$export$d05e067dfbf28190(esp) {
    const { exports: exports, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashErase(loader), "eraseFlash");
}
async function $ab281c7fc44d0ebe$export$7e15979a366a1374(esp, offset, size) {
    const { exports: exports, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashEraseRegion(loader, offset, size), "eraseRegion");
}



async function $9d856592110c6ba7$export$dbf2e808ad9a907a(esp, address, length, options = {}) {
    const { module: module, exports: exports, scratch: scratch, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    const chunkSize = options.chunkSize && options.chunkSize > 0 ? options.chunkSize : length;
    const out = new Uint8Array(length);
    const staging = scratch.payloadBuffer(Math.max(chunkSize, 1));
    let offset = 0;
    while(offset < length){
        const n = Math.min(chunkSize, length - offset);
        (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashRead(loader, staging, address + offset, n), `readFlash @ 0x${(address + offset).toString(16)}`);
        out.set(module.HEAPU8.subarray(staging, staging + n), offset);
        offset += n;
        if (options.onProgress && length > 0) options.onProgress(offset / length * 100, offset, length);
    }
    return out;
}



async function $d83d12d5030d645b$export$ffff3129d011251a(esp) {
    const { module: module, exports: exports, scratch: scratch, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    const ptr = scratch.payloadBuffer(6);
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.readMac(loader, ptr), "readMac");
    return module.HEAPU8.slice(ptr, ptr + 6);
}



async function $b208dbc6e919d265$export$c22522a4dfa48e9c(esp) {
    const { exports: exports, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    return await exports.getTarget(loader);
}



async function $9f4daaef4db9d5aa$export$1ac7757a5fb660fb(esp) {
    const { module: module, exports: exports, scratch: scratch, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    const ptr = scratch.payloadBuffer((0, $43292515e4603796$export$3018f0a16fa89afe));
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.getSecurityInfo(loader, ptr), "getSecurityInfo");
    return (0, $43292515e4603796$export$71fa25b9c7159982)(module.HEAPU8.slice(ptr, ptr + (0, $43292515e4603796$export$3018f0a16fa89afe)));
}









async function $4efbe9906758f68f$export$c317d4834b996bf5(esp, address) {
    const { module: module, exports: exports, scratch: scratch, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.readRegister(loader, address, scratch.u32), "readRegister");
    return module.getValue(scratch.u32, "i32") >>> 0;
}
async function $4efbe9906758f68f$export$889498a501147759(esp, address, value) {
    const { exports: exports, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.writeRegister(loader, address, value), "writeRegister");
}


class $2bb77dda76009c14$export$c643cc54d6326a6f {
    constructor(){
        this.XTAL_CLK_DIVIDER = 1;
    }
    async readReg(esp, address) {
        return (0, $4efbe9906758f68f$export$c317d4834b996bf5)(esp, address);
    }
    /**
     * Measure crystal frequency from UART clock divider (esptool algorithm).
     * @param esp
     * @param include48 Normalize to 48 MHz when estimate is high (ESP32-C5).
     */ async measureCrystalFreq(esp, include48 = false) {
        const uartDiv = await this.readReg(esp, this.UART_CLKDIV_REG) & this.UART_CLKDIV_MASK;
        const etsXtal = (0, $271cf31eff24549b$export$55427e926be628d4)(esp).transport.baudrate * uartDiv / 1e6 / this.XTAL_CLK_DIVIDER;
        let normXtal;
        if (include48 && etsXtal > 45) normXtal = 48;
        else if (etsXtal > 33) normXtal = 40;
        else normXtal = 26;
        return normXtal;
    }
}


class $48c7f21169d49005$export$b7173f2d596cb720 extends (0, $2bb77dda76009c14$export$c643cc54d6326a6f) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP8266";
        this.EFUSE_RD_REG_BASE = 0x3ff00050;
        this.UART_CLKDIV_REG = 0x60000014;
        this.UART_CLKDIV_MASK = 0xfffff;
        this.XTAL_CLK_DIVIDER = 2;
    }
    async readEfuse(esp, offset) {
        return this.readReg(esp, this.EFUSE_RD_REG_BASE + 4 * offset);
    }
    async getChipDescription(esp) {
        const efuse3 = await this.readEfuse(esp, 2);
        const efuse0 = await this.readEfuse(esp, 0);
        const is8285 = (efuse0 & 16 | efuse3 & 65536) !== 0;
        return is8285 ? "ESP8285" : "ESP8266EX";
    }
    async getChipFeatures(esp) {
        const features = [
            "WiFi"
        ];
        if (await this.getChipDescription(esp) === "ESP8285") features.push("Embedded Flash");
        return features;
    }
    async getCrystalFreq(esp) {
        return this.measureCrystalFreq(esp);
    }
    async readMac(esp) {
        const mac0 = await this.readEfuse(esp, 0) >>> 0;
        const mac1 = await this.readEfuse(esp, 1) >>> 0;
        const mac3 = await this.readEfuse(esp, 3) >>> 0;
        let oui;
        if (mac3 !== 0) oui = [
            mac3 >> 16 & 0xff,
            mac3 >> 8 & 0xff,
            mac3 & 0xff
        ];
        else if ((mac1 >> 16 & 0xff) === 0) oui = [
            0x18,
            0xfe,
            0x34
        ];
        else if ((mac1 >> 16 & 0xff) === 1) oui = [
            0xac,
            0xd0,
            0x74
        ];
        else oui = [
            0x18,
            0xfe,
            0x34
        ];
        return new Uint8Array([
            oui[0],
            oui[1],
            oui[2],
            mac1 >> 8 & 0xff,
            mac1 & 0xff,
            mac0 >> 24 & 0xff
        ]);
    }
}



class $e4abeb5bcdcc88f9$export$e09e2fba47679cf2 extends (0, $2bb77dda76009c14$export$c643cc54d6326a6f) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32";
        this.EFUSE_RD_REG_BASE = 0x3ff5a000;
        this.DR_REG_SYSCON_BASE = 0x3ff66000;
        this.UART_CLKDIV_REG = 0x3ff40014;
        this.UART_CLKDIV_MASK = 0xfffff;
        this.XTAL_CLK_DIVIDER = 1;
    }
    async readEfuse(esp, offset) {
        return this.readReg(esp, this.EFUSE_RD_REG_BASE + 4 * offset);
    }
    async getPkgVersion(esp) {
        const word3 = await this.readEfuse(esp, 3);
        let pkgVersion = word3 >> 9 & 0x07;
        pkgVersion += (word3 >> 2 & 0x1) << 3;
        return pkgVersion;
    }
    async getChipRevision(esp) {
        const word3 = await this.readEfuse(esp, 3);
        const word5 = await this.readEfuse(esp, 5);
        const apbCtlDate = await this.readReg(esp, this.DR_REG_SYSCON_BASE + 0x7c);
        const revBit0 = word3 >> 15 & 0x1;
        const revBit1 = word5 >> 20 & 0x1;
        const revBit2 = apbCtlDate >> 31 & 0x1;
        if (revBit0 !== 0) {
            if (revBit1 !== 0) return revBit2 !== 0 ? 3 : 2;
            return 1;
        }
        return 0;
    }
    async getChipDescription(esp) {
        const chipDesc = [
            "ESP32-D0WDQ6",
            "ESP32-D0WD",
            "ESP32-D2WD",
            "",
            "ESP32-U4WDH",
            "ESP32-PICO-D4",
            "ESP32-PICO-V3-02",
            "ESP32-D0WDR2-V3"
        ];
        const pkgVersion = await this.getPkgVersion(esp);
        const chipRevision = await this.getChipRevision(esp);
        const rev3 = chipRevision === 3;
        const singleCore = await this.readEfuse(esp, 3) & 1;
        if (singleCore !== 0) {
            chipDesc[0] = "ESP32-S0WDQ6";
            chipDesc[1] = "ESP32-S0WD";
        }
        if (rev3) chipDesc[5] = "ESP32-PICO-V3";
        let chipName = pkgVersion >= 0 && pkgVersion < chipDesc.length && chipDesc[pkgVersion] ? chipDesc[pkgVersion] : "Unknown ESP32";
        if (rev3 && (pkgVersion === 0 || pkgVersion === 1)) chipName += "-V3";
        return `${chipName} (revision v${chipRevision}.0)`;
    }
    async getChipFeatures(esp) {
        const features = [
            "Wi-Fi"
        ];
        const word3 = await this.readEfuse(esp, 3);
        if ((word3 & 2) === 0) features.push("BT");
        if ((word3 & 1) !== 0) features.push("Single Core");
        else features.push("Dual Core");
        if ((word3 & 8192) !== 0) features.push((word3 & 4096) !== 0 ? "160MHz" : "240MHz");
        const pkgVersion = await this.getPkgVersion(esp);
        if ([
            2,
            4,
            5,
            6
        ].includes(pkgVersion)) features.push("Embedded Flash");
        if (pkgVersion === 6) features.push("Embedded PSRAM");
        const word4 = await this.readEfuse(esp, 4);
        if ((word4 >> 8 & 0x1f) !== 0) features.push("VRef calibration in efuse");
        if ((word3 >> 14 & 0x1) !== 0) features.push("BLK3 partially reserved");
        const word6 = await this.readEfuse(esp, 6);
        const codingScheme = [
            "None",
            "3/4",
            "Repeat (UNSUPPORTED)",
            "None (may contain encoding data)"
        ];
        features.push(`Coding Scheme ${codingScheme[word6 & 0x3]}`);
        return features;
    }
    async getCrystalFreq(esp) {
        return this.measureCrystalFreq(esp);
    }
}



class $a1dbcc0cc5ee5458$export$4fb717d12681de23 extends (0, $e4abeb5bcdcc88f9$export$e09e2fba47679cf2) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-S2";
        this.EFUSE_BASE = 0x3f41a000;
        this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 0x044;
        this.EFUSE_BLOCK2_ADDR = this.EFUSE_BASE + 0x05c;
        this.MAC_EFUSE_REG = 0x3f41a044;
        this.UART_CLKDIV_REG = 0x3f400014;
        this.UART_CLKDIV_MASK = 0xfffff;
    }
    async getPkgVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 16) >> 0 & 0x0f;
    }
    async getMinorChipVersion(esp) {
        const hi = await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 20 & 0x01;
        const low = await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 16) >> 4 & 0x07;
        return (hi << 3) + low;
    }
    async getMajorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 18 & 0x03;
    }
    async getFlashCap(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 21 & 0x0f;
    }
    async getPsramCap(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 28 & 0x0f;
    }
    async getBlock2Version(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK2_ADDR + 16) >> 4 & 0x07;
    }
    async getChipDescription(esp) {
        var _a;
        const chipDesc = {
            0: "ESP32-S2",
            1: "ESP32-S2FH2",
            2: "ESP32-S2FH4",
            102: "ESP32-S2FNR2",
            100: "ESP32-S2R2"
        };
        const chipIndex = await this.getFlashCap(esp) + await this.getPsramCap(esp) * 100;
        const majorRev = await this.getMajorChipVersion(esp);
        const minorRev = await this.getMinorChipVersion(esp);
        return `${(_a = chipDesc[chipIndex]) !== null && _a !== void 0 ? _a : "Unknown ESP32-S2"} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(esp) {
        var _a, _b, _c;
        const features = [
            "Wi-Fi",
            "Single Core",
            "240MHz"
        ];
        const flashVersion = (_a = ({
            0: "No Embedded Flash",
            1: "Embedded Flash 2MB",
            2: "Embedded Flash 4MB"
        })[await this.getFlashCap(esp)]) !== null && _a !== void 0 ? _a : "Unknown Embedded Flash";
        features.push(flashVersion);
        const psramVersion = (_b = ({
            0: "No Embedded PSRAM",
            1: "Embedded PSRAM 2MB",
            2: "Embedded PSRAM 4MB"
        })[await this.getPsramCap(esp)]) !== null && _b !== void 0 ? _b : "Unknown Embedded PSRAM";
        features.push(psramVersion);
        const block2Version = (_c = ({
            0: "No calibration in BLK2 of efuse",
            1: "ADC and temperature sensor calibration in BLK2 of eFuse V1",
            2: "ADC and temperature sensor calibration in BLK2 of eFuse V2"
        })[await this.getBlock2Version(esp)]) !== null && _c !== void 0 ? _c : "Unknown calibration in BLK2";
        features.push(block2Version);
        return features;
    }
    async getCrystalFreq(esp) {
        return 40;
    }
}



class $416a4fc550af044e$export$d17dfcbab3a5ba52 extends (0, $e4abeb5bcdcc88f9$export$e09e2fba47679cf2) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-C3";
        this.EFUSE_BASE = 0x60008800;
        this.MAC_EFUSE_REG = this.EFUSE_BASE + 0x044;
        this.UART_CLKDIV_REG = 0x60000014;
        this.UART_CLKDIV_MASK = 0xfffff;
    }
    async getPkgVersion(esp) {
        const addr = this.EFUSE_BASE + 0x044 + 12;
        return await this.readReg(esp, addr) >> 21 & 0x07;
    }
    async getMinorChipVersion(esp) {
        const hi = await this.readReg(esp, this.EFUSE_BASE + 0x044 + 20) >> 23 & 0x01;
        const low = await this.readReg(esp, this.EFUSE_BASE + 0x044 + 12) >> 18 & 0x07;
        return (hi << 3) + low;
    }
    async getMajorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BASE + 0x044 + 20) >> 24 & 0x03;
    }
    async getFlashCap(esp) {
        const addr = this.EFUSE_BASE + 0x044 + 12;
        return await this.readReg(esp, addr) >> 27 & 0x07;
    }
    async getFlashVendor(esp) {
        var _a;
        const addr = this.EFUSE_BASE + 0x044 + 16;
        const vendorId = await this.readReg(esp, addr) >> 0 & 0x07;
        return (_a = ({
            1: "XMC",
            2: "GD",
            3: "FM",
            4: "TT",
            5: "ZBIT"
        })[vendorId]) !== null && _a !== void 0 ? _a : "";
    }
    async getChipDescription(esp) {
        var _a;
        const chipDesc = {
            0: "ESP32-C3 (QFN32)",
            1: "ESP8685 (QFN28)",
            2: "ESP32-C3 AZ (QFN32)",
            3: "ESP8686 (QFN24)"
        };
        const pkg = await this.getPkgVersion(esp);
        const majorRev = await this.getMajorChipVersion(esp);
        const minorRev = await this.getMinorChipVersion(esp);
        return `${(_a = chipDesc[pkg]) !== null && _a !== void 0 ? _a : "Unknown ESP32-C3"} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(esp) {
        const features = [
            "Wi-Fi",
            "BT 5 (LE)",
            "Single Core",
            "160MHz"
        ];
        const flashMap = {
            0: null,
            1: "Embedded Flash 4MB",
            2: "Embedded Flash 2MB",
            3: "Embedded Flash 1MB",
            4: "Embedded Flash 8MB"
        };
        const flashCap = await this.getFlashCap(esp);
        const flashVendor = await this.getFlashVendor(esp);
        const flash = Object.prototype.hasOwnProperty.call(flashMap, flashCap) ? flashMap[flashCap] : "Unknown Embedded Flash";
        if (flash !== null) features.push(flashVendor ? `${flash} (${flashVendor})` : flash);
        return features;
    }
    async getCrystalFreq(esp) {
        return 40;
    }
}



class $e599bbb994ae198b$export$e18277a04821a5e extends (0, $e4abeb5bcdcc88f9$export$e09e2fba47679cf2) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-S3";
        this.EFUSE_BASE = 0x60007000;
        this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 0x044;
        this.EFUSE_BLOCK2_ADDR = this.EFUSE_BASE + 0x05c;
        this.MAC_EFUSE_REG = this.EFUSE_BASE + 0x044;
        this.UART_CLKDIV_REG = 0x60000014;
        this.UART_CLKDIV_MASK = 0xfffff;
    }
    async getPkgVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 21 & 0x07;
    }
    async getRawMinorChipVersion(esp) {
        const hi = await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 20) >> 23 & 0x01;
        const low = await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 18 & 0x07;
        return (hi << 3) + low;
    }
    async getBlkVersionMajor(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK2_ADDR + 16) >> 0 & 0x03;
    }
    async getBlkVersionMinor(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 24 & 0x07;
    }
    async isEco0(esp, minorRaw) {
        return (minorRaw & 0x7) === 0 && await this.getBlkVersionMajor(esp) === 1 && await this.getBlkVersionMinor(esp) === 1;
    }
    async getMinorChipVersion(esp) {
        const minorRaw = await this.getRawMinorChipVersion(esp);
        if (await this.isEco0(esp, minorRaw)) return 0;
        return minorRaw;
    }
    async getRawMajorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 20) >> 24 & 0x03;
    }
    async getMajorChipVersion(esp) {
        const minorRaw = await this.getRawMinorChipVersion(esp);
        if (await this.isEco0(esp, minorRaw)) return 0;
        return this.getRawMajorChipVersion(esp);
    }
    async getFlashCap(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 27 & 0x07;
    }
    async getFlashVendor(esp) {
        var _a;
        const vendorId = await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 16) >> 0 & 0x07;
        return (_a = ({
            1: "XMC",
            2: "GD",
            3: "FM",
            4: "TT",
            5: "BY"
        })[vendorId]) !== null && _a !== void 0 ? _a : "";
    }
    async getPsramCap(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 16) >> 3 & 0x03;
    }
    async getPsramVendor(esp) {
        var _a;
        const vendorId = await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 16) >> 7 & 0x0f;
        return (_a = ({
            1: "AP_3v3",
            2: "AP_1v8"
        })[vendorId]) !== null && _a !== void 0 ? _a : "";
    }
    async getChipDescription(esp) {
        var _a;
        const pkgVersion = await this.getPkgVersion(esp);
        const chipDesc = {
            0: "ESP32-S3 (QFN56)",
            1: "ESP32-S3-PICO-1 (LGA56)"
        };
        const majorRev = await this.getMajorChipVersion(esp);
        const minorRev = await this.getMinorChipVersion(esp);
        return `${(_a = chipDesc[pkgVersion]) !== null && _a !== void 0 ? _a : "Unknown ESP32-S3"} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(esp) {
        const features = [
            "Wi-Fi",
            "BT 5 (LE)",
            "Dual Core + LP Core",
            "240MHz"
        ];
        const flashMap = {
            0: null,
            1: "Embedded Flash 8MB",
            2: "Embedded Flash 4MB"
        };
        const flashCap = await this.getFlashCap(esp);
        const flashVendor = await this.getFlashVendor(esp);
        const flash = Object.prototype.hasOwnProperty.call(flashMap, flashCap) ? flashMap[flashCap] : "Unknown Embedded Flash";
        if (flash !== null) features.push(flashVendor ? `${flash} (${flashVendor})` : flash);
        const psramMap = {
            0: null,
            1: "Embedded PSRAM 8MB",
            2: "Embedded PSRAM 2MB"
        };
        const psramCap = await this.getPsramCap(esp);
        const psramVendor = await this.getPsramVendor(esp);
        const psram = Object.prototype.hasOwnProperty.call(psramMap, psramCap) ? psramMap[psramCap] : "Unknown Embedded PSRAM";
        if (psram !== null) features.push(psramVendor ? `${psram} (${psramVendor})` : psram);
        return features;
    }
    async getCrystalFreq(esp) {
        return 40;
    }
}



class $5c8814b0874d28a0$export$8ad31a2aa21b3abf extends (0, $416a4fc550af044e$export$d17dfcbab3a5ba52) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-C2";
        this.EFUSE_BASE = 0x60008800;
        this.MAC_EFUSE_REG = this.EFUSE_BASE + 0x040;
        this.UART_CLKDIV_REG = 0x60000014;
        this.UART_CLKDIV_MASK = 0xfffff;
        this.XTAL_CLK_DIVIDER = 1;
    }
    async getPkgVersion(esp) {
        const addr = this.EFUSE_BASE + 0x040 + 4;
        return await this.readReg(esp, addr) >> 22 & 0x07;
    }
    async getChipRevision(esp) {
        const addr = this.EFUSE_BASE + 0x040 + 4;
        return (await this.readReg(esp, addr) & 3145728) >> 20;
    }
    async getChipDescription(esp) {
        const pkgVer = await this.getPkgVersion(esp);
        const chipRev = await this.getChipRevision(esp);
        const desc = pkgVer === 0 || pkgVer === 1 ? "ESP32-C2" : "Unknown ESP32-C2";
        return `${desc} (revision v${chipRev}.0)`;
    }
    async getChipFeatures(esp) {
        return [
            "Wi-Fi",
            "BT 5 (LE)"
        ];
    }
    async getCrystalFreq(esp) {
        return this.measureCrystalFreq(esp);
    }
}



class $357f63c077465dd4$export$652353697ef98b38 extends (0, $416a4fc550af044e$export$d17dfcbab3a5ba52) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-C6";
        this.EFUSE_BASE = 0x600b0800;
        this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 0x044;
        this.MAC_EFUSE_REG = this.EFUSE_BASE + 0x044;
        this.UART_CLKDIV_REG = 0x60000014;
        this.UART_CLKDIV_MASK = 0xfffff;
    }
    async getPkgVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 21 & 0x07;
    }
    async getFlashCap(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 27 & 0x07;
    }
    async getMinorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 18 & 0x07;
    }
    async getMajorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 20) >> 24 & 0x03;
    }
    async getChipDescription(esp) {
        const pkgVer = await this.getPkgVersion(esp);
        let chipName = "Unknown ESP32-C6";
        if (pkgVer === 0) chipName = "ESP32-C6 (QFN40)";
        else if (pkgVer === 1) {
            const flashCap = await this.getFlashCap(esp);
            if (flashCap === 1) chipName = "ESP32-C6FH4 (QFN32)";
            else if (flashCap === 2) chipName = "ESP32-C6FH8 (QFN32)";
        }
        const majorRev = await this.getMajorChipVersion(esp);
        const minorRev = await this.getMinorChipVersion(esp);
        return `${chipName} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(esp) {
        var _a;
        const flashVersion = (_a = ({
            1: "Embedded Flash 4MB",
            2: "Embedded Flash 8MB"
        })[await this.getFlashCap(esp)]) !== null && _a !== void 0 ? _a : "Unknown Embedded Flash";
        return [
            "Wi-Fi 6",
            "BT 5 (LE)",
            "IEEE802.15.4",
            "Single Core + LP Core",
            "160MHz",
            flashVersion
        ];
    }
    async getCrystalFreq(esp) {
        return 40;
    }
}


class $c535bdcd0d37cd31$export$d31876c33eaae20b extends (0, $357f63c077465dd4$export$652353697ef98b38) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-C5";
        this.EFUSE_BASE = 0x600b4800;
        this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 0x044;
        this.MAC_EFUSE_REG = this.EFUSE_BASE + 0x044;
        this.UART_CLKDIV_REG = 0x60000014;
        this.UART_CLKDIV_MASK = 0xfffff;
        this.XTAL_CLK_DIVIDER = 1;
    }
    async getPkgVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8) >> 26 & 0x07;
    }
    async getMinorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8) >> 0 & 0x0f;
    }
    async getMajorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8) >> 4 & 0x03;
    }
    async getChipDescription(esp) {
        const pkgVer = await this.getPkgVersion(esp);
        const majorRev = await this.getMajorChipVersion(esp);
        const minorRev = await this.getMinorChipVersion(esp);
        const name = pkgVer === 0 ? "ESP32-C5" : "Unknown ESP32-C5";
        return `${name} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(esp) {
        return [
            "Wi-Fi 6 (dual-band)",
            "BT 5 (LE)",
            "IEEE802.15.4",
            "Single Core + LP Core",
            "240MHz"
        ];
    }
    async getCrystalFreq(esp) {
        return this.measureCrystalFreq(esp, true);
    }
}



class $08150c7eafcc09b3$export$2184cd7dbcdab15a extends (0, $357f63c077465dd4$export$652353697ef98b38) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-H2";
    }
    async getPkgVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 16) >> 0 & 0x07;
    }
    async getMinorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 18 & 0x07;
    }
    async getMajorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 12) >> 21 & 0x03;
    }
    async getChipDescription(esp) {
        const pkgVer = await this.getPkgVersion(esp);
        const majorRev = await this.getMajorChipVersion(esp);
        const minorRev = await this.getMinorChipVersion(esp);
        const name = pkgVer === 0 ? "ESP32-H2" : "Unknown ESP32-H2";
        return `${name} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(esp) {
        return [
            "BT 5 (LE)",
            "IEEE802.15.4",
            "Single Core",
            "96MHz"
        ];
    }
    async getCrystalFreq(esp) {
        return 32;
    }
}




class $2eed265d9a6a1b04$export$80700ef855e8973d extends (0, $e4abeb5bcdcc88f9$export$e09e2fba47679cf2) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-P4";
        this.EFUSE_BASE = 0x5012d000;
        this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 0x044;
        this.MAC_EFUSE_REG = this.EFUSE_BASE + 0x044;
        this.UART_CLKDIV_REG = 0x50000014;
        this.UART_CLKDIV_MASK = 0xfffff;
    }
    async getPkgVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8) >> 20 & 0x07;
    }
    async getMinorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8) >> 0 & 0x0f;
    }
    async getMajorChipVersion(esp) {
        const v = await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8);
        return (v >> 23 & 1) << 2 | v >> 4 & 0x03;
    }
    async getChipDescription(esp) {
        const pkgVersion = await this.getPkgVersion(esp);
        const majorRev = await this.getMajorChipVersion(esp);
        const minorRev = await this.getMinorChipVersion(esp);
        const name = pkgVersion === 0 ? "ESP32-P4" : "Unknown ESP32-P4";
        return `${name} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(esp) {
        return [
            "High-Performance MCU"
        ];
    }
    async getCrystalFreq(esp) {
        return 40;
    }
}



class $f3974cbf99f73134$export$65e940a5fe8ab28d extends (0, $357f63c077465dd4$export$652353697ef98b38) {
    constructor(){
        super(...arguments);
        this.CHIP_NAME = "ESP32-C61";
        this.EFUSE_BASE = 0x600b4800;
        this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 0x044;
        this.MAC_EFUSE_REG = this.EFUSE_BASE + 0x044;
    }
    async getPkgVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8) >> 26 & 0x07;
    }
    async getMinorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8) >> 0 & 0x0f;
    }
    async getMajorChipVersion(esp) {
        return await this.readReg(esp, this.EFUSE_BLOCK1_ADDR + 8) >> 4 & 0x03;
    }
    async getChipDescription(esp) {
        const pkgVer = await this.getPkgVersion(esp);
        const majorRev = await this.getMajorChipVersion(esp);
        const minorRev = await this.getMinorChipVersion(esp);
        const name = pkgVer === 0 ? "ESP32-C61" : "Unknown ESP32-C61";
        return `${name} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(esp) {
        return [
            "Wi-Fi 6",
            "BT 5 (LE)"
        ];
    }
}



const $7fac5ef4941af15b$var$ROM_BY_CHIP = {
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp8266]: ()=>new (0, $48c7f21169d49005$export$b7173f2d596cb720)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32]: ()=>new (0, $e4abeb5bcdcc88f9$export$e09e2fba47679cf2)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32S2]: ()=>new (0, $a1dbcc0cc5ee5458$export$4fb717d12681de23)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32C3]: ()=>new (0, $416a4fc550af044e$export$d17dfcbab3a5ba52)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32S3]: ()=>new (0, $e599bbb994ae198b$export$e18277a04821a5e)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32C2]: ()=>new (0, $5c8814b0874d28a0$export$8ad31a2aa21b3abf)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32C5]: ()=>new (0, $c535bdcd0d37cd31$export$d31876c33eaae20b)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32H2]: ()=>new (0, $08150c7eafcc09b3$export$2184cd7dbcdab15a)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32C6]: ()=>new (0, $357f63c077465dd4$export$652353697ef98b38)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32P4]: ()=>new (0, $2eed265d9a6a1b04$export$80700ef855e8973d)(),
    [(0, $43292515e4603796$export$9183d8d8a3fef820).Esp32C61]: ()=>new (0, $f3974cbf99f73134$export$65e940a5fe8ab28d)()
};
function $7fac5ef4941af15b$export$e97f31c7dee6d8e5(chip) {
    const factory = $7fac5ef4941af15b$var$ROM_BY_CHIP[chip];
    if (!factory) throw new Error(`No chip-info ROM for TargetChip ${chip}`);
    return factory();
}


/**
 * GET_SECURITY_INFO is not implemented on ESP8266 or the original ESP32.
 * esp_loader_get_security_info() still sends the command and waits out a
 * timeout, which can desync the link, so those two targets skip the call.
 */ const $29965f508277515c$var$CHIPS_WITHOUT_SECURITY_INFO = [
    (0, $43292515e4603796$export$9183d8d8a3fef820).Esp8266,
    (0, $43292515e4603796$export$9183d8d8a3fef820).Esp32
];
const $29965f508277515c$var$chipInfoCache = new WeakMap();
function $29965f508277515c$var$formatMac(mac) {
    return Array.from(mac).map((b)=>b.toString(16).padStart(2, "0")).join(":");
}
function $29965f508277515c$export$7b1d32a58c5eab59(info) {
    if (info.secureDownloadMode) {
        const lines = [
            `Chip is ${info.chipName} in Secure Download Mode`
        ];
        if (info.mac.length === 6) lines.push(`MAC: ${$29965f508277515c$var$formatMac(info.mac)}`);
        return lines.join("\n");
    }
    const lines = [
        `Chip is ${info.description}`
    ];
    if (info.features.length > 0) lines.push(`Features: ${info.features.join(", ")}`);
    if (info.crystalMhz > 0) lines.push(`Crystal is ${info.crystalMhz}MHz`);
    if (info.mac.length === 6) lines.push(`MAC: ${$29965f508277515c$var$formatMac(info.mac)}`);
    return lines.join("\n");
}
function $29965f508277515c$var$recoverAfterReadFailure(esp, field) {
    var _a;
    (0, $271cf31eff24549b$export$55427e926be628d4)(esp).transport.clearRx();
    (_a = (0, $271cf31eff24549b$export$b839db9a5671a324)(esp)) === null || _a === void 0 || _a(`[W] Unable to read chip ${field}; continuing with partial info`);
}
async function $29965f508277515c$var$readChipMac(esp, rom, chip) {
    // esp_loader_read_mac() rejects ESP8266, so only that target uses the
    // TypeScript eFuse implementation. Other targets use the native path once:
    // retrying the same READ_REG commands after a protocol error risks desync.
    if (chip === (0, $43292515e4603796$export$9183d8d8a3fef820).Esp8266) return rom.readMac ? rom.readMac(esp) : new Uint8Array(0);
    return (0, $d83d12d5030d645b$export$ffff3129d011251a)(esp);
}
async function $29965f508277515c$export$afc6a90c42dc0724(esp) {
    const cached = $29965f508277515c$var$chipInfoCache.get(esp);
    if (cached) return cached;
    const chip = await (0, $b208dbc6e919d265$export$c22522a4dfa48e9c)(esp);
    const rom = (0, $7fac5ef4941af15b$export$e97f31c7dee6d8e5)(chip);
    let secureDownloadMode = esp.connectionMode === "secure-download";
    if (!$29965f508277515c$var$CHIPS_WITHOUT_SECURITY_INFO.includes(chip)) try {
        const security = await (0, $9f4daaef4db9d5aa$export$1ac7757a5fb660fb)(esp);
        secureDownloadMode = security.secureDownloadModeEnabled;
    } catch  {
    // GET_SECURITY_INFO unsupported on some ROM versions.
    }
    if (secureDownloadMode) {
        const info = {
            chip: chip,
            chipName: rom.CHIP_NAME,
            description: rom.CHIP_NAME,
            features: [],
            crystalMhz: 0,
            mac: new Uint8Array(0),
            secureDownloadMode: true
        };
        $29965f508277515c$var$chipInfoCache.set(esp, info);
        return info;
    }
    // Degrade field by field: a single unreadable eFuse should not drop the
    // whole banner (esptool behaves the same way in limited / SDM setups).
    let description = rom.CHIP_NAME;
    try {
        description = await rom.getChipDescription(esp);
    } catch  {
        $29965f508277515c$var$recoverAfterReadFailure(esp, "description");
    }
    let features = [];
    try {
        features = await rom.getChipFeatures(esp);
    } catch  {
        $29965f508277515c$var$recoverAfterReadFailure(esp, "features");
    }
    let crystalMhz = 0;
    try {
        crystalMhz = await rom.getCrystalFreq(esp);
    } catch  {
        $29965f508277515c$var$recoverAfterReadFailure(esp, "crystal frequency");
    }
    let mac = new Uint8Array(0);
    try {
        mac = await $29965f508277515c$var$readChipMac(esp, rom, chip);
    } catch  {
        $29965f508277515c$var$recoverAfterReadFailure(esp, "MAC");
    }
    const info = {
        chip: chip,
        chipName: rom.CHIP_NAME,
        description: description,
        features: features,
        crystalMhz: crystalMhz,
        mac: mac,
        secureDownloadMode: false
    };
    $29965f508277515c$var$chipInfoCache.set(esp, info);
    return info;
}




/** Maximum MEM_DATA block. Matches ESP_RAM_BLOCK in esp-serial-flasher. */ const $21e7e50f42a9c885$var$RAM_BLOCK_SIZE = 0x1800;
async function $21e7e50f42a9c885$export$d436fb4f48555ad7(esp, options) {
    const { module: module, exports: exports, scratch: scratch, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    const { address: address, data: data, entrypoint: entrypoint } = options;
    const size = data.length;
    const blockSize = $21e7e50f42a9c885$var$RAM_BLOCK_SIZE;
    const staging = scratch.payloadBuffer(Math.min(blockSize, Math.max(size, 1)));
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.memStart(loader, {
        offset: address,
        size: size,
        blockSize: blockSize
    }), "loadRam start");
    for(let offset = 0; offset < size; offset += blockSize){
        const currentBlockSize = Math.min(blockSize, size - offset);
        module.HEAPU8.set(data.subarray(offset, offset + currentBlockSize), staging);
        (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.memWrite(loader, staging, currentBlockSize), `loadRam @ +${offset}`);
        if (options.onProgress && size > 0) {
            const written = offset + currentBlockSize;
            options.onProgress(written / size * 100, written, size);
        }
    }
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.memFinish(loader, entrypoint), "loadRam finish");
}



async function $032766c092e269dd$export$a1d55daa9b734c1c(esp) {
    const { exports: exports, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    await exports.resetTarget(loader);
}



/** Per-round left-rotate counts from RFC 1321. */ const $d66212065e152aff$var$SHIFT = [
    7,
    12,
    17,
    22,
    7,
    12,
    17,
    22,
    7,
    12,
    17,
    22,
    7,
    12,
    17,
    22,
    5,
    9,
    14,
    20,
    5,
    9,
    14,
    20,
    5,
    9,
    14,
    20,
    5,
    9,
    14,
    20,
    4,
    11,
    16,
    23,
    4,
    11,
    16,
    23,
    4,
    11,
    16,
    23,
    4,
    11,
    16,
    23,
    6,
    10,
    15,
    21,
    6,
    10,
    15,
    21,
    6,
    10,
    15,
    21,
    6,
    10,
    15,
    21
];
/** T[i] = floor(2^32 * abs(sin(i))) for i = 1..64. */ const $d66212065e152aff$var$K = new Uint32Array(64);
for(let i = 0; i < 64; i++)$d66212065e152aff$var$K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
function $d66212065e152aff$export$a58ec6a60c09ca72(data) {
    const bitLength = data.length * 8;
    // 0x80, then zeros, so the length is 56 mod 64 before the 8-byte bit count.
    const mod = (data.length + 1) % 64;
    const zeros = mod <= 56 ? 56 - mod : 120 - mod;
    const padded = new Uint8Array(data.length + 1 + zeros + 8);
    padded.set(data);
    padded[data.length] = 0x80;
    const paddedView = new DataView(padded.buffer);
    paddedView.setUint32(padded.length - 8, bitLength >>> 0, true);
    paddedView.setUint32(padded.length - 4, Math.floor(bitLength / 0x100000000), true);
    let a0 = 0x67452301;
    let b0 = 0xefcdab89;
    let c0 = 0x98badcfe;
    let d0 = 0x10325476;
    const words = new Uint32Array(16);
    for(let offset = 0; offset < padded.length; offset += 64){
        for(let i = 0; i < 16; i++)words[i] = paddedView.getUint32(offset + i * 4, true);
        let a = a0;
        let b = b0;
        let c = c0;
        let d = d0;
        for(let i = 0; i < 64; i++){
            let f;
            let g;
            if (i < 16) {
                f = b & c | ~b & d;
                g = i;
            } else if (i < 32) {
                f = d & b | ~d & c;
                g = (5 * i + 1) % 16;
            } else if (i < 48) {
                f = b ^ c ^ d;
                g = (3 * i + 5) % 16;
            } else {
                f = c ^ (b | ~d);
                g = 7 * i % 16;
            }
            f = f + a + $d66212065e152aff$var$K[i] + words[g] >>> 0;
            const rotated = (f << $d66212065e152aff$var$SHIFT[i] | f >>> 32 - $d66212065e152aff$var$SHIFT[i]) >>> 0;
            a = d;
            d = c;
            c = b;
            b = b + rotated >>> 0;
        }
        a0 = a0 + a >>> 0;
        b0 = b0 + b >>> 0;
        c0 = c0 + c >>> 0;
        d0 = d0 + d >>> 0;
    }
    const out = new Uint8Array(16);
    const outView = new DataView(out.buffer);
    outView.setUint32(0, a0, true);
    outView.setUint32(4, b0, true);
    outView.setUint32(8, c0, true);
    outView.setUint32(12, d0, true);
    return out;
}


const $bdd7f3fa516d598a$export$1a3f23f128860179 = 32;
function $bdd7f3fa516d598a$export$68aff9e4e2c7f924(md5) {
    const hex = new Uint8Array($bdd7f3fa516d598a$export$1a3f23f128860179);
    for(let i = 0; i < 16; i++){
        const byte = md5[i];
        hex[i * 2] = $bdd7f3fa516d598a$var$hexDigit(byte >> 4);
        hex[i * 2 + 1] = $bdd7f3fa516d598a$var$hexDigit(byte & 0x0f);
    }
    return hex;
}
function $bdd7f3fa516d598a$var$hexDigit(nibble) {
    return nibble < 10 ? 0x30 + nibble : 0x57 + nibble;
}
async function $bdd7f3fa516d598a$export$34a85979039849d5(esp, address, image, md5Digest) {
    const digest = (md5Digest === null || md5Digest === void 0 ? void 0 : md5Digest.length) === 16 ? md5Digest : (0, $d66212065e152aff$export$a58ec6a60c09ca72)(image);
    const { module: module, exports: exports, scratch: scratch, loader: loader } = (0, $271cf31eff24549b$export$55427e926be628d4)(esp);
    const encoded = $bdd7f3fa516d598a$export$68aff9e4e2c7f924(digest);
    const ptr = scratch.payloadBuffer(encoded.length);
    module.HEAPU8.set(encoded, ptr);
    (0, $271cf31eff24549b$export$778e9fcff4a6507d)(await exports.flashVerifyKnownMd5(loader, address, image.length, ptr), "verifyFlash");
}







var $b44km = parcelRequire("b44km");
/*
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in
 * compliance with the License. You may obtain a copy of
 * the License at
 *
 *    https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in
 * writing, software distributed under the License is
 * distributed on an "AS IS" BASIS, WITHOUT WARRANTIES
 * OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing
 * permissions and limitations under the License.
 */ 'use strict';
var $d2bbb828b377f05f$export$24d5ae9391ffe6e0;
(function(SerialPolyfillProtocol) {
    SerialPolyfillProtocol[SerialPolyfillProtocol["UsbCdcAcm"] = 0] = "UsbCdcAcm";
})($d2bbb828b377f05f$export$24d5ae9391ffe6e0 || ($d2bbb828b377f05f$export$24d5ae9391ffe6e0 = {}));
const $d2bbb828b377f05f$var$kSetLineCoding = 0x20;
const $d2bbb828b377f05f$var$kSetControlLineState = 0x22;
const $d2bbb828b377f05f$var$kSendBreak = 0x23;
const $d2bbb828b377f05f$var$kDefaultBufferSize = 255;
const $d2bbb828b377f05f$var$kDefaultDataBits = 8;
const $d2bbb828b377f05f$var$kDefaultParity = 'none';
const $d2bbb828b377f05f$var$kDefaultStopBits = 1;
const $d2bbb828b377f05f$var$kAcceptableDataBits = [
    16,
    8,
    7,
    6,
    5
];
const $d2bbb828b377f05f$var$kAcceptableStopBits = [
    1,
    2
];
const $d2bbb828b377f05f$var$kAcceptableParity = [
    'none',
    'even',
    'odd'
];
const $d2bbb828b377f05f$var$kParityIndexMapping = [
    'none',
    'odd',
    'even'
];
const $d2bbb828b377f05f$var$kStopBitsIndexMapping = [
    1,
    1.5,
    2
];
const $d2bbb828b377f05f$var$kDefaultPolyfillOptions = {
    protocol: $d2bbb828b377f05f$export$24d5ae9391ffe6e0.UsbCdcAcm,
    usbControlInterfaceClass: 2,
    usbTransferInterfaceClass: 10
};
/**
 * Utility function to get the interface implementing a desired class.
 * @param {USBDevice} device The USB device.
 * @param {number} classCode The desired interface class.
 * @return {USBInterface} The first interface found that implements the desired
 * class.
 * @throws TypeError if no interface is found.
 */ function $d2bbb828b377f05f$var$findInterface(device, classCode) {
    const configuration = device.configurations[0];
    for (const iface of configuration.interfaces){
        const alternate = iface.alternates[0];
        if (alternate.interfaceClass === classCode) return iface;
    }
    throw new TypeError(`Unable to find interface with class ${classCode}.`);
}
/**
 * Utility function to get an endpoint with a particular direction.
 * @param {USBInterface} iface The interface to search.
 * @param {USBDirection} direction The desired transfer direction.
 * @return {USBEndpoint} The first endpoint with the desired transfer direction.
 * @throws TypeError if no endpoint is found.
 */ function $d2bbb828b377f05f$var$findEndpoint(iface, direction) {
    const alternate = iface.alternates[0];
    for (const endpoint of alternate.endpoints){
        if (endpoint.direction == direction) return endpoint;
    }
    throw new TypeError(`Interface ${iface.interfaceNumber} does not have an ` + `${direction} endpoint.`);
}
/**
 * Implementation of the underlying source API[1] which reads data from a USB
 * endpoint. This can be used to construct a ReadableStream.
 *
 * [1]: https://streams.spec.whatwg.org/#underlying-source-api
 */ class $d2bbb828b377f05f$var$UsbEndpointUnderlyingSource {
    /**
     * Constructs a new UnderlyingSource that will pull data from the specified
     * endpoint on the given USB device.
     *
     * @param {USBDevice} device
     * @param {USBEndpoint} endpoint
     * @param {function} onError function to be called on error
     */ constructor(device, endpoint, onError){
        this.type = 'bytes';
        this.device_ = device;
        this.endpoint_ = endpoint;
        this.onError_ = onError;
    }
    /**
     * Reads a chunk of data from the device.
     *
     * @param {ReadableByteStreamController} controller
     */ pull(controller) {
        (async ()=>{
            var _a;
            let chunkSize;
            if (controller.desiredSize) {
                const d = controller.desiredSize / this.endpoint_.packetSize;
                chunkSize = Math.ceil(d) * this.endpoint_.packetSize;
            } else chunkSize = this.endpoint_.packetSize;
            try {
                const result = await this.device_.transferIn(this.endpoint_.endpointNumber, chunkSize);
                if (result.status != 'ok') {
                    controller.error(`USB error: ${result.status}`);
                    this.onError_();
                }
                if ((_a = result.data) === null || _a === void 0 ? void 0 : _a.buffer) {
                    const chunk = new Uint8Array(result.data.buffer, result.data.byteOffset, result.data.byteLength);
                    controller.enqueue(chunk);
                }
            } catch (error) {
                controller.error(error.toString());
                this.onError_();
            }
        })();
    }
}
/**
 * Implementation of the underlying sink API[2] which writes data to a USB
 * endpoint. This can be used to construct a WritableStream.
 *
 * [2]: https://streams.spec.whatwg.org/#underlying-sink-api
 */ class $d2bbb828b377f05f$var$UsbEndpointUnderlyingSink {
    /**
     * Constructs a new UnderlyingSink that will write data to the specified
     * endpoint on the given USB device.
     *
     * @param {USBDevice} device
     * @param {USBEndpoint} endpoint
     * @param {function} onError function to be called on error
     */ constructor(device, endpoint, onError){
        this.device_ = device;
        this.endpoint_ = endpoint;
        this.onError_ = onError;
    }
    /**
     * Writes a chunk to the device.
     *
     * @param {Uint8Array} chunk
     * @param {WritableStreamDefaultController} controller
     */ async write(chunk, controller) {
        try {
            const result = await this.device_.transferOut(this.endpoint_.endpointNumber, chunk);
            if (result.status != 'ok') {
                controller.error(result.status);
                this.onError_();
            }
        } catch (error) {
            controller.error(error.toString());
            this.onError_();
        }
    }
}
class $d2bbb828b377f05f$export$237d90817cb05a2f {
    /**
     * constructor taking a WebUSB device that creates a SerialPort instance.
     * @param {USBDevice} device A device acquired from the WebUSB API
     * @param {SerialPolyfillOptions} polyfillOptions Optional options to
     * configure the polyfill.
     */ constructor(device, polyfillOptions){
        this.polyfillOptions_ = Object.assign(Object.assign({}, $d2bbb828b377f05f$var$kDefaultPolyfillOptions), polyfillOptions);
        this.outputSignals_ = {
            dataTerminalReady: false,
            requestToSend: false,
            break: false
        };
        this.device_ = device;
        this.controlInterface_ = $d2bbb828b377f05f$var$findInterface(this.device_, this.polyfillOptions_.usbControlInterfaceClass);
        this.transferInterface_ = $d2bbb828b377f05f$var$findInterface(this.device_, this.polyfillOptions_.usbTransferInterfaceClass);
        this.inEndpoint_ = $d2bbb828b377f05f$var$findEndpoint(this.transferInterface_, 'in');
        this.outEndpoint_ = $d2bbb828b377f05f$var$findEndpoint(this.transferInterface_, 'out');
    }
    /**
     * Getter for the readable attribute. Constructs a new ReadableStream as
     * necessary.
     * @return {ReadableStream} the current readable stream
     */ get readable() {
        var _a;
        if (!this.readable_ && this.device_.opened) this.readable_ = new ReadableStream(new $d2bbb828b377f05f$var$UsbEndpointUnderlyingSource(this.device_, this.inEndpoint_, ()=>{
            this.readable_ = null;
        }), {
            highWaterMark: (_a = this.serialOptions_.bufferSize) !== null && _a !== void 0 ? _a : $d2bbb828b377f05f$var$kDefaultBufferSize
        });
        return this.readable_;
    }
    /**
     * Getter for the writable attribute. Constructs a new WritableStream as
     * necessary.
     * @return {WritableStream} the current writable stream
     */ get writable() {
        var _a;
        if (!this.writable_ && this.device_.opened) this.writable_ = new WritableStream(new $d2bbb828b377f05f$var$UsbEndpointUnderlyingSink(this.device_, this.outEndpoint_, ()=>{
            this.writable_ = null;
        }), new ByteLengthQueuingStrategy({
            highWaterMark: (_a = this.serialOptions_.bufferSize) !== null && _a !== void 0 ? _a : $d2bbb828b377f05f$var$kDefaultBufferSize
        }));
        return this.writable_;
    }
    /**
     * a function that opens the device and claims all interfaces needed to
     * control and communicate to and from the serial device
     * @param {SerialOptions} options Object containing serial options
     * @return {Promise<void>} A promise that will resolve when device is ready
     * for communication
     */ async open(options) {
        this.serialOptions_ = options;
        this.validateOptions();
        try {
            await this.device_.open();
            if (this.device_.configuration === null) await this.device_.selectConfiguration(1);
            await this.device_.claimInterface(this.controlInterface_.interfaceNumber);
            if (this.controlInterface_ !== this.transferInterface_) await this.device_.claimInterface(this.transferInterface_.interfaceNumber);
            await this.setLineCoding();
            await this.setSignals({
                dataTerminalReady: true
            });
        } catch (error) {
            if (this.device_.opened) await this.device_.close();
            throw new Error('Error setting up device: ' + error.toString());
        }
    }
    /**
     * Closes the port.
     *
     * @return {Promise<void>} A promise that will resolve when the port is
     * closed.
     */ async close() {
        const promises = [];
        if (this.readable_) promises.push(this.readable_.cancel());
        if (this.writable_) promises.push(this.writable_.abort());
        await Promise.all(promises);
        this.readable_ = null;
        this.writable_ = null;
        if (this.device_.opened) {
            await this.setSignals({
                dataTerminalReady: false,
                requestToSend: false
            });
            await this.device_.close();
        }
    }
    /**
     * Forgets the port.
     *
     * @return {Promise<void>} A promise that will resolve when the port is
     * forgotten.
     */ async forget() {
        return this.device_.forget();
    }
    /**
     * A function that returns properties of the device.
     * @return {SerialPortInfo} Device properties.
     */ getInfo() {
        return {
            usbVendorId: this.device_.vendorId,
            usbProductId: this.device_.productId
        };
    }
    /**
     * A function used to change the serial settings of the device
     * @param {object} options the object which carries serial settings data
     * @return {Promise<void>} A promise that will resolve when the options are
     * set
     */ reconfigure(options) {
        this.serialOptions_ = Object.assign(Object.assign({}, this.serialOptions_), options);
        this.validateOptions();
        return this.setLineCoding();
    }
    /**
     * Sets control signal state for the port.
     * @param {SerialOutputSignals} signals The signals to enable or disable.
     * @return {Promise<void>} a promise that is resolved when the signal state
     * has been changed.
     */ async setSignals(signals) {
        this.outputSignals_ = Object.assign(Object.assign({}, this.outputSignals_), signals);
        if (signals.dataTerminalReady !== undefined || signals.requestToSend !== undefined) {
            // The Set_Control_Line_State command expects a bitmap containing the
            // values of all output signals that should be enabled or disabled.
            //
            // Ref: USB CDC specification version 1.1 §6.2.14.
            const value = (this.outputSignals_.dataTerminalReady ? 1 : 0) | (this.outputSignals_.requestToSend ? 2 : 0);
            await this.device_.controlTransferOut({
                'requestType': 'class',
                'recipient': 'interface',
                'request': $d2bbb828b377f05f$var$kSetControlLineState,
                'value': value,
                'index': this.controlInterface_.interfaceNumber
            });
        }
        if (signals.break !== undefined) {
            // The SendBreak command expects to be given a duration for how long the
            // break signal should be asserted. Passing 0xFFFF enables the signal
            // until 0x0000 is send.
            //
            // Ref: USB CDC specification version 1.1 §6.2.15.
            const value = this.outputSignals_.break ? 0xFFFF : 0x0000;
            await this.device_.controlTransferOut({
                'requestType': 'class',
                'recipient': 'interface',
                'request': $d2bbb828b377f05f$var$kSendBreak,
                'value': value,
                'index': this.controlInterface_.interfaceNumber
            });
        }
    }
    /**
     * Checks the serial options for validity and throws an error if it is
     * not valid
     */ validateOptions() {
        if (!this.isValidBaudRate(this.serialOptions_.baudRate)) throw new RangeError('invalid Baud Rate ' + this.serialOptions_.baudRate);
        if (!this.isValidDataBits(this.serialOptions_.dataBits)) throw new RangeError('invalid dataBits ' + this.serialOptions_.dataBits);
        if (!this.isValidStopBits(this.serialOptions_.stopBits)) throw new RangeError('invalid stopBits ' + this.serialOptions_.stopBits);
        if (!this.isValidParity(this.serialOptions_.parity)) throw new RangeError('invalid parity ' + this.serialOptions_.parity);
    }
    /**
     * Checks the baud rate for validity
     * @param {number} baudRate the baud rate to check
     * @return {boolean} A boolean that reflects whether the baud rate is valid
     */ isValidBaudRate(baudRate) {
        return baudRate % 1 === 0;
    }
    /**
     * Checks the data bits for validity
     * @param {number} dataBits the data bits to check
     * @return {boolean} A boolean that reflects whether the data bits setting is
     * valid
     */ isValidDataBits(dataBits) {
        if (typeof dataBits === 'undefined') return true;
        return $d2bbb828b377f05f$var$kAcceptableDataBits.includes(dataBits);
    }
    /**
     * Checks the stop bits for validity
     * @param {number} stopBits the stop bits to check
     * @return {boolean} A boolean that reflects whether the stop bits setting is
     * valid
     */ isValidStopBits(stopBits) {
        if (typeof stopBits === 'undefined') return true;
        return $d2bbb828b377f05f$var$kAcceptableStopBits.includes(stopBits);
    }
    /**
     * Checks the parity for validity
     * @param {string} parity the parity to check
     * @return {boolean} A boolean that reflects whether the parity is valid
     */ isValidParity(parity) {
        if (typeof parity === 'undefined') return true;
        return $d2bbb828b377f05f$var$kAcceptableParity.includes(parity);
    }
    /**
     * sends the options alog the control interface to set them on the device
     * @return {Promise} a promise that will resolve when the options are set
     */ async setLineCoding() {
        var _a, _b, _c;
        // Ref: USB CDC specification version 1.1 §6.2.12.
        const buffer = new ArrayBuffer(7);
        const view = new DataView(buffer);
        view.setUint32(0, this.serialOptions_.baudRate, true);
        view.setUint8(4, $d2bbb828b377f05f$var$kStopBitsIndexMapping.indexOf((_a = this.serialOptions_.stopBits) !== null && _a !== void 0 ? _a : $d2bbb828b377f05f$var$kDefaultStopBits));
        view.setUint8(5, $d2bbb828b377f05f$var$kParityIndexMapping.indexOf((_b = this.serialOptions_.parity) !== null && _b !== void 0 ? _b : $d2bbb828b377f05f$var$kDefaultParity));
        view.setUint8(6, (_c = this.serialOptions_.dataBits) !== null && _c !== void 0 ? _c : $d2bbb828b377f05f$var$kDefaultDataBits);
        const result = await this.device_.controlTransferOut({
            'requestType': 'class',
            'recipient': 'interface',
            'request': $d2bbb828b377f05f$var$kSetLineCoding,
            'value': 0x00,
            'index': this.controlInterface_.interfaceNumber
        }, buffer);
        if (result.status != 'ok') throw new DOMException('NetworkError', 'Failed to set line coding.');
    }
}
/** implementation of the global navigator.serial object */ class $d2bbb828b377f05f$var$Serial {
    /**
     * Requests permission to access a new port.
     *
     * @param {SerialPortRequestOptions} options
     * @param {SerialPolyfillOptions} polyfillOptions
     * @return {Promise<SerialPort>}
     */ async requestPort(options, polyfillOptions) {
        polyfillOptions = Object.assign(Object.assign({}, $d2bbb828b377f05f$var$kDefaultPolyfillOptions), polyfillOptions);
        const usbFilters = [];
        if (options && options.filters) for (const filter of options.filters){
            const usbFilter = {
                classCode: polyfillOptions.usbControlInterfaceClass
            };
            if (filter.usbVendorId !== undefined) usbFilter.vendorId = filter.usbVendorId;
            if (filter.usbProductId !== undefined) usbFilter.productId = filter.usbProductId;
            usbFilters.push(usbFilter);
        }
        if (usbFilters.length === 0) usbFilters.push({
            classCode: polyfillOptions.usbControlInterfaceClass
        });
        const device = await navigator.usb.requestDevice({
            'filters': usbFilters
        });
        const port = new $d2bbb828b377f05f$export$237d90817cb05a2f(device, polyfillOptions);
        return port;
    }
    /**
     * Get the set of currently available ports.
     *
     * @param {SerialPolyfillOptions} polyfillOptions Polyfill configuration that
     * should be applied to these ports.
     * @return {Promise<SerialPort[]>} a promise that is resolved with a list of
     * ports.
     */ async getPorts(polyfillOptions) {
        polyfillOptions = Object.assign(Object.assign({}, $d2bbb828b377f05f$var$kDefaultPolyfillOptions), polyfillOptions);
        const devices = await navigator.usb.getDevices();
        const ports = [];
        devices.forEach((device)=>{
            try {
                const port = new $d2bbb828b377f05f$export$237d90817cb05a2f(device, polyfillOptions);
                ports.push(port);
            } catch (e) {
            // Skip unrecognized port.
            }
        });
        return ports;
    }
}
const $d2bbb828b377f05f$export$6c2c9a00e27c07e8 = new $d2bbb828b377f05f$var$Serial();


const $382e02c9bbd5d50b$var$baudrates = document.getElementById("baudrates");
const $382e02c9bbd5d50b$var$connectButton = document.getElementById("connectButton");
const $382e02c9bbd5d50b$var$disconnectButton = document.getElementById("disconnectButton");
const $382e02c9bbd5d50b$var$detectFlashButton = document.getElementById("detectFlashButton");
const $382e02c9bbd5d50b$var$readMacButton = document.getElementById("readMacButton");
const $382e02c9bbd5d50b$var$eraseButton = document.getElementById("eraseButton");
const $382e02c9bbd5d50b$var$addFileButton = document.getElementById("addFile");
const $382e02c9bbd5d50b$var$addHexFileButton = document.getElementById("addHexFile");
const $382e02c9bbd5d50b$var$hexFileInput = document.getElementById("hexFileInput");
const $382e02c9bbd5d50b$var$programButton = document.getElementById("programButton");
const $382e02c9bbd5d50b$var$filesDiv = document.getElementById("files");
const $382e02c9bbd5d50b$var$terminal = document.getElementById("terminal");
const $382e02c9bbd5d50b$var$lblBaudrate = document.getElementById("lblBaudrate");
const $382e02c9bbd5d50b$var$lblConnTo = document.getElementById("lblConnTo");
const $382e02c9bbd5d50b$var$table = document.getElementById("fileTable");
const $382e02c9bbd5d50b$var$alertDiv = document.getElementById("alertDiv");
const $382e02c9bbd5d50b$var$programDiv = document.getElementById("program");
const $382e02c9bbd5d50b$var$consoleDiv = document.getElementById("console");
const $382e02c9bbd5d50b$var$consoleBaudrates = document.getElementById("consoleBaudrates");
const $382e02c9bbd5d50b$var$reconnectDelay = document.getElementById("reconnectDelay");
const $382e02c9bbd5d50b$var$maxRetriesInput = document.getElementById("maxRetries");
const $382e02c9bbd5d50b$var$consoleStartButton = document.getElementById("consoleStartButton");
const $382e02c9bbd5d50b$var$consoleStopButton = document.getElementById("consoleStopButton");
const $382e02c9bbd5d50b$var$resetButton = document.getElementById("resetButton");
const $382e02c9bbd5d50b$var$useWebUsb = document.getElementById("useWebUsb");
const $382e02c9bbd5d50b$var$lblConsoleBaudrate = document.getElementById("lblConsoleBaudrate");
const $382e02c9bbd5d50b$var$lblConsoleFor = document.getElementById("lblConsoleFor");
const $382e02c9bbd5d50b$var$serialLib = !navigator.serial && navigator.usb ? (0, $d2bbb828b377f05f$export$6c2c9a00e27c07e8) : navigator.serial;
const $382e02c9bbd5d50b$var$term = new Terminal({
    cols: 120,
    rows: 40
});
$382e02c9bbd5d50b$var$term.open($382e02c9bbd5d50b$var$terminal);

const $382e02c9bbd5d50b$var$wasmUrl = new URL((parcelRequire("cNTzK"))).href;
let $382e02c9bbd5d50b$var$transport;
let $382e02c9bbd5d50b$var$esp;
let $382e02c9bbd5d50b$var$deviceInfo = null;
let $382e02c9bbd5d50b$var$isConsoleClosed = true;
let $382e02c9bbd5d50b$var$isReconnecting = false;
let $382e02c9bbd5d50b$var$consoleLineBuffer = "";
const $382e02c9bbd5d50b$var$consoleDecoder = new TextDecoder("utf-8");
$382e02c9bbd5d50b$var$disconnectButton.style.display = "none";
$382e02c9bbd5d50b$var$detectFlashButton.style.display = "none";
$382e02c9bbd5d50b$var$readMacButton.style.display = "none";
$382e02c9bbd5d50b$var$eraseButton.style.display = "none";
$382e02c9bbd5d50b$var$filesDiv.style.display = "none";
$382e02c9bbd5d50b$var$consoleStopButton.style.display = "none";
$382e02c9bbd5d50b$var$resetButton.style.display = "none";
const $382e02c9bbd5d50b$var$sleep = (ms)=>new Promise((resolve)=>setTimeout(resolve, ms));
function $382e02c9bbd5d50b$var$handleFileSelect(evt) {
    const input = evt.target;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev)=>{
        if (ev.target?.result instanceof ArrayBuffer) input.data = new Uint8Array(ev.target.result);
    };
    reader.readAsArrayBuffer(file);
}
function $382e02c9bbd5d50b$var$logLine(msg) {
    $382e02c9bbd5d50b$var$term.writeln(msg);
}
function $382e02c9bbd5d50b$var$showAlert(message) {
    const alertmsg = document.getElementById("alertmsg");
    if (alertmsg) alertmsg.innerHTML = `<strong>${message}</strong>`;
    $382e02c9bbd5d50b$var$alertDiv.style.display = "block";
    $382e02c9bbd5d50b$var$term.writeln(`Error: ${message}`);
}
function $382e02c9bbd5d50b$var$formatMac(mac) {
    return Array.from(mac).map((b)=>b.toString(16).padStart(2, "0")).join(":");
}
/**
 * Add a row for flash address + file selection.
 */ function $382e02c9bbd5d50b$var$addFileRow(offset = 0x10000) {
    const rowCount = $382e02c9bbd5d50b$var$table.rows.length;
    const row = $382e02c9bbd5d50b$var$table.insertRow(rowCount);
    const cell1 = row.insertCell(0);
    const cell2 = row.insertCell(1);
    const cell3 = row.insertCell(2);
    cell1.innerHTML = `<input type="text" value="0x${offset.toString(16)}" style="width: 100px;" />`;
    cell2.innerHTML = '<input type="file" accept=".bin,.img" />';
    cell3.innerHTML = '<input type="button" value="Remove" class="btn btn-danger btn-sm" />';
    const fileInput = cell2.childNodes[0];
    fileInput.addEventListener("change", $382e02c9bbd5d50b$var$handleFileSelect, false);
    cell3.childNodes[0].onclick = ()=>{
        if ($382e02c9bbd5d50b$var$table.rows.length > 1) $382e02c9bbd5d50b$var$table.deleteRow(row.rowIndex);
    };
}
$382e02c9bbd5d50b$var$addFileRow(0x0);
$382e02c9bbd5d50b$var$addFileRow(0x8000);
$382e02c9bbd5d50b$var$addFileRow(0x10000);
function $382e02c9bbd5d50b$var$setConnectedUi(connected) {
    $382e02c9bbd5d50b$var$connectButton.style.display = connected ? "none" : "initial";
    $382e02c9bbd5d50b$var$disconnectButton.style.display = connected ? "initial" : "none";
    $382e02c9bbd5d50b$var$detectFlashButton.style.display = connected ? "initial" : "none";
    $382e02c9bbd5d50b$var$readMacButton.style.display = connected ? "initial" : "none";
    $382e02c9bbd5d50b$var$eraseButton.style.display = connected ? "initial" : "none";
    $382e02c9bbd5d50b$var$filesDiv.style.display = connected ? "initial" : "none";
    $382e02c9bbd5d50b$var$lblBaudrate.style.display = connected ? "none" : "initial";
    $382e02c9bbd5d50b$var$baudrates.style.display = connected ? "none" : "initial";
    $382e02c9bbd5d50b$var$lblConnTo.style.display = connected ? "block" : "none";
    $382e02c9bbd5d50b$var$consoleDiv.style.display = connected ? "none" : "initial";
}
function $382e02c9bbd5d50b$var$cleanUp() {
    $382e02c9bbd5d50b$var$transport = undefined;
    $382e02c9bbd5d50b$var$esp = undefined;
    $382e02c9bbd5d50b$var$deviceInfo = null;
}
const $382e02c9bbd5d50b$var$IDF_LOG_LEVEL_REGEX = /^(I|W|E) \([\d.: -]+\)/;
const $382e02c9bbd5d50b$var$ANSI = {
    RED: "\x1b[1;31m",
    GREEN: "\x1b[0;32m",
    YELLOW: "\x1b[0;33m",
    NORMAL: "\x1b[0m"
};
function $382e02c9bbd5d50b$var$colorizeIdfLine(line) {
    const match = $382e02c9bbd5d50b$var$IDF_LOG_LEVEL_REGEX.exec(line);
    if (!match) return line;
    const color = match[1] === "E" ? $382e02c9bbd5d50b$var$ANSI.RED : match[1] === "W" ? $382e02c9bbd5d50b$var$ANSI.YELLOW : $382e02c9bbd5d50b$var$ANSI.GREEN;
    return color + line + $382e02c9bbd5d50b$var$ANSI.NORMAL;
}
function $382e02c9bbd5d50b$var$onConsoleRx(chunk) {
    $382e02c9bbd5d50b$var$consoleLineBuffer += $382e02c9bbd5d50b$var$consoleDecoder.decode(chunk, {
        stream: true
    });
    let idx;
    while((idx = $382e02c9bbd5d50b$var$consoleLineBuffer.indexOf("\n")) !== -1){
        const lineWithEol = $382e02c9bbd5d50b$var$consoleLineBuffer.slice(0, idx + 1);
        $382e02c9bbd5d50b$var$consoleLineBuffer = $382e02c9bbd5d50b$var$consoleLineBuffer.slice(idx + 1);
        const lineStripped = lineWithEol.replace(/\r?\n$/, "");
        const eol = lineWithEol.slice(lineStripped.length);
        $382e02c9bbd5d50b$var$term.write($382e02c9bbd5d50b$var$colorizeIdfLine(lineStripped) + eol);
    }
}
let $382e02c9bbd5d50b$var$detachConsoleListener = null;
function $382e02c9bbd5d50b$var$attachConsoleListener() {
    if (!$382e02c9bbd5d50b$var$transport) return;
    $382e02c9bbd5d50b$var$detachConsoleListener?.();
    $382e02c9bbd5d50b$var$transport.setRxSink(null);
    $382e02c9bbd5d50b$var$detachConsoleListener = $382e02c9bbd5d50b$var$transport.addRxObserver($382e02c9bbd5d50b$var$onConsoleRx);
}
function $382e02c9bbd5d50b$var$detachConsole() {
    $382e02c9bbd5d50b$var$detachConsoleListener?.();
    $382e02c9bbd5d50b$var$detachConsoleListener = null;
}
async function $382e02c9bbd5d50b$var$setupDeviceLostCallback() {
    if (!$382e02c9bbd5d50b$var$transport) return;
    $382e02c9bbd5d50b$var$transport.setDeviceLostCallback(async ()=>{
        if ($382e02c9bbd5d50b$var$isConsoleClosed || $382e02c9bbd5d50b$var$isReconnecting) return;
        $382e02c9bbd5d50b$var$term.writeln("\n[DEVICE LOST] Device disconnected. Trying to reconnect...");
        await $382e02c9bbd5d50b$var$sleep(parseInt($382e02c9bbd5d50b$var$reconnectDelay.value, 10));
        $382e02c9bbd5d50b$var$isReconnecting = true;
        const maxRetries = parseInt($382e02c9bbd5d50b$var$maxRetriesInput.value, 10);
        let retryCount = 0;
        while(retryCount < maxRetries && !$382e02c9bbd5d50b$var$isConsoleClosed){
            retryCount++;
            $382e02c9bbd5d50b$var$term.writeln(`\n[RECONNECT] Attempt ${retryCount}/${maxRetries}...`);
            if ($382e02c9bbd5d50b$var$serialLib && "getPorts" in $382e02c9bbd5d50b$var$serialLib && typeof $382e02c9bbd5d50b$var$serialLib.getPorts === "function") {
                const ports = await $382e02c9bbd5d50b$var$serialLib.getPorts();
                if (ports.length > 0 && $382e02c9bbd5d50b$var$deviceInfo) {
                    const newDevice = ports.find((port)=>port.getInfo().usbVendorId === $382e02c9bbd5d50b$var$deviceInfo.usbVendorId && port.getInfo().usbProductId === $382e02c9bbd5d50b$var$deviceInfo.usbProductId);
                    if (newDevice && $382e02c9bbd5d50b$var$transport) {
                        try {
                            await $382e02c9bbd5d50b$var$transport.close();
                        } catch  {
                        // port may already be gone
                        }
                        $382e02c9bbd5d50b$var$transport.updateDevice(newDevice);
                        $382e02c9bbd5d50b$var$term.writeln("[RECONNECT] Found previously authorized device, connecting...");
                        await $382e02c9bbd5d50b$var$transport.open(parseInt($382e02c9bbd5d50b$var$consoleBaudrates.value, 10));
                        $382e02c9bbd5d50b$var$attachConsoleListener();
                        await $382e02c9bbd5d50b$var$setupDeviceLostCallback();
                        $382e02c9bbd5d50b$var$term.writeln("[RECONNECT] Successfully reconnected!");
                        $382e02c9bbd5d50b$var$consoleStopButton.style.display = "initial";
                        $382e02c9bbd5d50b$var$resetButton.style.display = "initial";
                        $382e02c9bbd5d50b$var$isReconnecting = false;
                        return;
                    }
                }
            }
            if (retryCount < maxRetries) {
                $382e02c9bbd5d50b$var$term.writeln(`[RECONNECT] Device not found, retrying in ${parseInt($382e02c9bbd5d50b$var$reconnectDelay.value, 10)}ms...`);
                await $382e02c9bbd5d50b$var$sleep(parseInt($382e02c9bbd5d50b$var$reconnectDelay.value, 10));
            }
        }
        if (retryCount >= maxRetries) {
            $382e02c9bbd5d50b$var$term.writeln("\n[RECONNECT] Failed to reconnect after max attempts. Please manually reconnect.");
            $382e02c9bbd5d50b$var$isReconnecting = false;
        }
    });
}
async function $382e02c9bbd5d50b$var$requestTransport() {
    if ($382e02c9bbd5d50b$var$useWebUsb.checked) {
        const port = await (0, $a54a1b3e2ae1b2a3$export$a4b8013f1b846cf0).requestPort();
        $382e02c9bbd5d50b$var$deviceInfo = port.getInfo();
        return new (0, $f85288b2321f99cc$export$86495b081fef8e52)(port.asSerialPort());
    }
    if (!$382e02c9bbd5d50b$var$serialLib) throw new Error("Web Serial is not supported in this browser.");
    const port = await $382e02c9bbd5d50b$var$serialLib.requestPort();
    $382e02c9bbd5d50b$var$deviceInfo = port.getInfo();
    return new (0, $f85288b2321f99cc$export$86495b081fef8e52)(port);
}
$382e02c9bbd5d50b$var$connectButton.onclick = async ()=>{
    try {
        $382e02c9bbd5d50b$var$transport = await $382e02c9bbd5d50b$var$requestTransport();
        $382e02c9bbd5d50b$var$logLine("Opening serial port at 115200...");
        await $382e02c9bbd5d50b$var$transport.open(115200);
        const baudrate = parseInt($382e02c9bbd5d50b$var$baudrates.value, 10);
        $382e02c9bbd5d50b$var$esp = await (0, $a375698d89af289b$export$2c36b955a9e42c81)({
            transport: $382e02c9bbd5d50b$var$transport,
            baudrate: baudrate,
            openTransport: false,
            factory: (0, $b44km.default),
            wasmUrl: $382e02c9bbd5d50b$var$wasmUrl,
            log: $382e02c9bbd5d50b$var$logLine
        });
        try {
            const info = await (0, $29965f508277515c$export$afc6a90c42dc0724)($382e02c9bbd5d50b$var$esp);
            for (const line of (0, $29965f508277515c$export$7b1d32a58c5eab59)(info).split("\n"))$382e02c9bbd5d50b$var$logLine(line);
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            $382e02c9bbd5d50b$var$logLine(`Chip info unavailable (${msg})`);
            const chip = await (0, $b208dbc6e919d265$export$c22522a4dfa48e9c)($382e02c9bbd5d50b$var$esp);
            $382e02c9bbd5d50b$var$logLine(`Chip is ${(0, $43292515e4603796$export$9183d8d8a3fef820)[chip] ?? chip}`);
        }
        if (baudrate !== 115200) $382e02c9bbd5d50b$var$logLine(`Stub uploaded, baud ${baudrate}`);
        else $382e02c9bbd5d50b$var$logLine("Stub uploaded");
        $382e02c9bbd5d50b$var$lblConnTo.innerHTML = `Connected to device: ${$382e02c9bbd5d50b$var$transport.getInfo() || "serial port"}`;
        $382e02c9bbd5d50b$var$setConnectedUi(true);
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        $382e02c9bbd5d50b$var$showAlert(msg);
        if ($382e02c9bbd5d50b$var$transport) {
            try {
                await $382e02c9bbd5d50b$var$transport.close();
            } catch  {
            // ignore
            }
            $382e02c9bbd5d50b$var$cleanUp();
        }
    }
};
$382e02c9bbd5d50b$var$detectFlashButton.onclick = async ()=>{
    if (!$382e02c9bbd5d50b$var$esp) return;
    try {
        const size = await (0, $b654cc069d2722ba$export$e8b5929a2a32419b)($382e02c9bbd5d50b$var$esp);
        $382e02c9bbd5d50b$var$logLine(`Flash size: ${size} bytes (${(size / 1048576).toFixed(2)} MB)`);
    } catch (e) {
        const msg = e instanceof (0, $271cf31eff24549b$export$693a96d6a3eb63ea) ? e.message : e instanceof Error ? e.message : String(e);
        $382e02c9bbd5d50b$var$showAlert(msg);
    }
};
$382e02c9bbd5d50b$var$readMacButton.onclick = async ()=>{
    if (!$382e02c9bbd5d50b$var$esp) return;
    try {
        const mac = await (0, $d83d12d5030d645b$export$ffff3129d011251a)($382e02c9bbd5d50b$var$esp);
        $382e02c9bbd5d50b$var$logLine(`MAC: ${$382e02c9bbd5d50b$var$formatMac(mac)}`);
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        $382e02c9bbd5d50b$var$showAlert(msg);
    }
};
$382e02c9bbd5d50b$var$eraseButton.onclick = async ()=>{
    if (!$382e02c9bbd5d50b$var$esp) return;
    if (!confirm("Erase the entire flash chip?")) return;
    try {
        $382e02c9bbd5d50b$var$eraseButton.disabled = true;
        $382e02c9bbd5d50b$var$logLine("Erasing flash...");
        await (0, $ab281c7fc44d0ebe$export$d05e067dfbf28190)($382e02c9bbd5d50b$var$esp);
        $382e02c9bbd5d50b$var$logLine("Erase complete.");
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        $382e02c9bbd5d50b$var$showAlert(msg);
    } finally{
        $382e02c9bbd5d50b$var$eraseButton.disabled = false;
    }
};
$382e02c9bbd5d50b$var$disconnectButton.onclick = async ()=>{
    if ($382e02c9bbd5d50b$var$esp) {
        try {
            await (0, $a375698d89af289b$export$4f830d9f134b3b5e)($382e02c9bbd5d50b$var$esp);
        } catch  {
        // session may already be gone
        }
        $382e02c9bbd5d50b$var$esp = undefined;
    }
    if ($382e02c9bbd5d50b$var$transport) await $382e02c9bbd5d50b$var$transport.close();
    $382e02c9bbd5d50b$var$cleanUp();
    $382e02c9bbd5d50b$var$term.reset();
    $382e02c9bbd5d50b$var$setConnectedUi(false);
};
$382e02c9bbd5d50b$var$addFileButton.onclick = ()=>$382e02c9bbd5d50b$var$addFileRow();
$382e02c9bbd5d50b$var$addHexFileButton.onclick = ()=>{
    $382e02c9bbd5d50b$var$hexFileInput.value = "";
    $382e02c9bbd5d50b$var$hexFileInput.click();
};
$382e02c9bbd5d50b$var$hexFileInput.addEventListener("change", ()=>{
    const file = $382e02c9bbd5d50b$var$hexFileInput.files?.[0];
    $382e02c9bbd5d50b$var$hexFileInput.value = "";
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".hex")) {
        $382e02c9bbd5d50b$var$showAlert("Add HEX File only accepts .hex files.");
        return;
    }
    const reader = new FileReader();
    reader.onload = (ev)=>{
        if (!(ev.target?.result instanceof ArrayBuffer)) {
            $382e02c9bbd5d50b$var$showAlert("Could not read HEX file.");
            return;
        }
        try {
            const segments = (0, $72241dbd916138bd$export$92eff444b2bc371b)(new Uint8Array(ev.target.result));
            if (segments.length === 0) {
                $382e02c9bbd5d50b$var$showAlert("Intel HEX file contains no data.");
                return;
            }
            for (const segment of segments){
                $382e02c9bbd5d50b$var$addFileRow(segment.address);
                const row = $382e02c9bbd5d50b$var$table.rows[$382e02c9bbd5d50b$var$table.rows.length - 1];
                const fileInput = row.cells[1].childNodes[0];
                fileInput.data = segment.data;
                const note = document.createElement("span");
                note.textContent = ` ${file.name} (${segment.data.length} bytes)`;
                row.cells[1].appendChild(note);
            }
        } catch (e) {
            $382e02c9bbd5d50b$var$showAlert(e instanceof Error ? e.message : String(e));
        }
    };
    reader.readAsArrayBuffer(file);
});
$382e02c9bbd5d50b$var$programButton.onclick = async ()=>{
    if (!$382e02c9bbd5d50b$var$esp) {
        $382e02c9bbd5d50b$var$showAlert("Connect to a device first.");
        return;
    }
    const fileArray = [];
    for(let index = 1; index < $382e02c9bbd5d50b$var$table.rows.length; index++){
        const row = $382e02c9bbd5d50b$var$table.rows[index];
        const addrInput = row.cells[0].childNodes[0];
        const fileInput = row.cells[1].childNodes[0];
        if (!fileInput.data) continue;
        const offset = parseInt(addrInput.value, 16);
        fileArray.push({
            address: offset,
            data: fileInput.data
        });
    }
    if (fileArray.length === 0) {
        $382e02c9bbd5d50b$var$showAlert("No files selected.");
        return;
    }
    try {
        $382e02c9bbd5d50b$var$programButton.disabled = true;
        await (0, $2195021028de7edd$export$1695ffb74a8a804d)($382e02c9bbd5d50b$var$esp, fileArray, {
            onProgress: (percent, written, total)=>{
                $382e02c9bbd5d50b$var$logLine(`Progress: ${percent.toFixed(1)}% (${written}/${total})`);
            }
        });
        $382e02c9bbd5d50b$var$logLine("Done flashing.");
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        $382e02c9bbd5d50b$var$showAlert(msg);
    } finally{
        $382e02c9bbd5d50b$var$programButton.disabled = false;
    }
};
$382e02c9bbd5d50b$var$consoleStartButton.onclick = async ()=>{
    try {
        if (!$382e02c9bbd5d50b$var$useWebUsb.checked && !$382e02c9bbd5d50b$var$serialLib) {
            $382e02c9bbd5d50b$var$showAlert("Web Serial is not supported in this browser.");
            return;
        }
        // End any flasher session before monitoring.
        if ($382e02c9bbd5d50b$var$esp) {
            try {
                await (0, $a375698d89af289b$export$4f830d9f134b3b5e)($382e02c9bbd5d50b$var$esp);
            } catch  {
            // session may already be gone
            }
            $382e02c9bbd5d50b$var$esp = undefined;
        }
        $382e02c9bbd5d50b$var$detachConsole();
        if ($382e02c9bbd5d50b$var$transport) {
            $382e02c9bbd5d50b$var$transport.setRxSink(null);
            try {
                await $382e02c9bbd5d50b$var$transport.close();
            } catch  {
            // ignore
            }
        } else $382e02c9bbd5d50b$var$transport = await $382e02c9bbd5d50b$var$requestTransport();
        await $382e02c9bbd5d50b$var$setupDeviceLostCallback();
        $382e02c9bbd5d50b$var$lblConsoleFor.style.display = "block";
        $382e02c9bbd5d50b$var$lblConsoleFor.innerHTML = `Connected to device: ${$382e02c9bbd5d50b$var$transport.getInfo() || "serial port"}`;
        $382e02c9bbd5d50b$var$lblConsoleBaudrate.style.display = "none";
        $382e02c9bbd5d50b$var$consoleBaudrates.style.display = "none";
        $382e02c9bbd5d50b$var$consoleStartButton.style.display = "none";
        $382e02c9bbd5d50b$var$consoleStopButton.style.display = "initial";
        $382e02c9bbd5d50b$var$resetButton.style.display = "initial";
        $382e02c9bbd5d50b$var$programDiv.style.display = "none";
        const baud = parseInt($382e02c9bbd5d50b$var$consoleBaudrates.value, 10);
        await $382e02c9bbd5d50b$var$transport.open(baud);
        $382e02c9bbd5d50b$var$isConsoleClosed = false;
        $382e02c9bbd5d50b$var$isReconnecting = false;
        $382e02c9bbd5d50b$var$consoleLineBuffer = "";
        $382e02c9bbd5d50b$var$attachConsoleListener();
        await $382e02c9bbd5d50b$var$transport.hardReset();
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        $382e02c9bbd5d50b$var$showAlert(msg);
        $382e02c9bbd5d50b$var$isConsoleClosed = true;
        $382e02c9bbd5d50b$var$programDiv.style.display = "initial";
        $382e02c9bbd5d50b$var$consoleStartButton.style.display = "initial";
        $382e02c9bbd5d50b$var$consoleStopButton.style.display = "none";
        $382e02c9bbd5d50b$var$resetButton.style.display = "none";
        $382e02c9bbd5d50b$var$lblConsoleBaudrate.style.display = "initial";
        $382e02c9bbd5d50b$var$consoleBaudrates.style.display = "initial";
        $382e02c9bbd5d50b$var$lblConsoleFor.style.display = "none";
    }
};
$382e02c9bbd5d50b$var$consoleStopButton.onclick = async ()=>{
    $382e02c9bbd5d50b$var$isConsoleClosed = true;
    $382e02c9bbd5d50b$var$isReconnecting = false;
    $382e02c9bbd5d50b$var$detachConsole();
    if ($382e02c9bbd5d50b$var$transport) await $382e02c9bbd5d50b$var$transport.close();
    if ($382e02c9bbd5d50b$var$consoleLineBuffer.length > 0) {
        $382e02c9bbd5d50b$var$term.write($382e02c9bbd5d50b$var$colorizeIdfLine($382e02c9bbd5d50b$var$consoleLineBuffer));
        $382e02c9bbd5d50b$var$consoleLineBuffer = "";
    }
    $382e02c9bbd5d50b$var$term.reset();
    $382e02c9bbd5d50b$var$lblConsoleBaudrate.style.display = "initial";
    $382e02c9bbd5d50b$var$consoleBaudrates.style.display = "initial";
    $382e02c9bbd5d50b$var$consoleStartButton.style.display = "initial";
    $382e02c9bbd5d50b$var$consoleStopButton.style.display = "none";
    $382e02c9bbd5d50b$var$resetButton.style.display = "none";
    $382e02c9bbd5d50b$var$lblConsoleFor.style.display = "none";
    $382e02c9bbd5d50b$var$programDiv.style.display = "initial";
    $382e02c9bbd5d50b$var$cleanUp();
};
$382e02c9bbd5d50b$var$resetButton.onclick = async ()=>{
    if (!$382e02c9bbd5d50b$var$transport || $382e02c9bbd5d50b$var$isConsoleClosed) return;
    try {
        await $382e02c9bbd5d50b$var$transport.hardReset();
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        $382e02c9bbd5d50b$var$term.writeln(`\n[RESET ERROR] ${msg}`);
    }
};


//# sourceMappingURL=typescript.d2894add.js.map
