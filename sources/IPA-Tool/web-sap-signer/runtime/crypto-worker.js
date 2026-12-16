// Each worker instantiates the same sap.wasm, with an independent guest context.
const nativeMemory = new Set([
  '_malloc', '_malloc_good_size', '_calloc', '_free', '_memcpy', '_memmove',
  '_memset', '___bzero', '___memcpy_chk', '___memset_chk', '_strlen', '_pthread_once',
  '_pthread_mutex_lock', '_pthread_mutex_unlock', '_pthread_rwlock_init',
  '_pthread_rwlock_init$UNIX2003', '_pthread_rwlock_unlock', '_pthread_rwlock_unlock$UNIX2003',
  '_pthread_rwlock_wrlock', '_pthread_rwlock_wrlock$UNIX2003',
]);
let initialized = false;
let mode;
let files;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
function installShims() {
  const registered = new Map();
  const nativeEntries = new Set();
  self.sapWasmRegisterShim = (address, name) => {
    const current = BigInt(address);
    registered.set(current, name);
    if (mode !== 'amd' && nativeMemory.has(name)) nativeEntries.add(current);
  };
  self.sapWasmShimHandled = false;
  self.sapWasmTrapHook = (handle, address) => {
    self.sapWasmShimHandled = false;
    const current = BigInt.asUintN(64, BigInt(address));
    if (mode === 'amd') {
      if (registered.has(current)) handle.emu_stop();
      return;
    }
    const name = registered.get(current);
    if (name && nativeMemory.has(name)) return;
    if (!name) for (const start of nativeEntries) if (current > start && current < start + 64n) return;
    handle.emu_stop();
  };
}
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'init') {
      if (initialized) throw new Error('Crypto runtime is already initialized');
      initialized = true;
      mode = new URL(self.location.href).searchParams.get('mode') === 'amd' ? 'amd' : 'sap';
      if (mode === 'amd') {
        files = new Map();
        if (data.state) files.set('/state.json', encoder.encode(JSON.stringify(data.state)));
        self.adiWasmSetArtifact = bytes => files.set('/adid', bytes);
        self.adiWasmReadFile = path => files.get(path) ?? null;
        self.adiWasmWriteFile = (path, bytes) => files.set(path, bytes.slice());
        self.adiWasmOutput = text => self.postMessage({ type: 'result', result: JSON.parse(text),
          state: JSON.parse(decoder.decode(files.get('/state.json'))) });
        self.adiWasmFailure = error => self.postMessage({ type: 'failure', error });
        self.adiWasmMode = true;
      }
      importScripts('./unicorn_x86.js', './wasm_exec.js');
      self.unicornModule = await self.MUnicorn({ print() {}, printErr() {} });
      installShims();
      self.fs.writeSync = (_fd, bytes) => bytes.length;
      const go = new self.Go();
      go.env = mode === 'amd' ? {
        TF_PROBE_GUEST_HOST_UUID: data.hostUUID,
        TF_PROBE_HOST_UUID_SOURCE: 'explicit-browser-state',
        TF_PROBE_MODERN_CLIENT_PROFILE: 'hypothetical-original-client',
        TF_PROBE_MODERN_DRIVER_PROFILE: 'absent',
      } : {};
      const response = await fetch('./sap.wasm');
      if (!response.ok) throw new Error('Cannot load combined sap.wasm');
      const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), go.importObject);
      go.run(instance).catch(error => self.postMessage({ type: 'failure', error: error.message }));
      if (mode !== 'amd') {
        if (!self.sapWasmSignerReady) throw new Error('SAP exports are unavailable');
        self.postMessage({ type: 'result', result: { ready: true } });
      }
    } else if (data.type === 'rpc') {
      if (mode === 'amd') {
        const error = self.adiWasmSubmit(JSON.stringify(data.request));
        if (error) throw new Error(error);
      } else {
        const request = data.request;
        const exports = { prepare: 'sapWasmPrepareSetup', finish: 'sapWasmFinishSetup',
          sign: 'sapWasmSign', close: 'sapWasmClose', kbsync: 'sapWasmGenerateKBSync' };
        if (!Object.hasOwn(exports, request.op)) throw new Error('Unknown SAP operation');
        try {
          const result = JSON.parse(self[exports[request.op]](...request.args));
          self.postMessage({ type: 'result', result: { ...result, id: request.id } });
        } catch (error) {
          self.postMessage({ type: 'result', result: { id: request.id, error: error.message } });
        }
      }
    }
  } catch (error) { self.postMessage({ type: 'failure', error: error.message }); }
};
