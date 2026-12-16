import { createAMDGenerator as createAMD } from './amd-generator.mjs';
export { openAMDStateStore } from './state-store.mjs';

function guidValue(value) {
  const result = String(value ?? '').replaceAll(':', '').trim().toUpperCase();
  if (!/^[0-9A-F]{12}$/.test(result)) throw new TypeError('GUID must contain six hexadecimal bytes');
  return result;
}
function dsidValue(value) {
  if (typeof value === 'number' && !Number.isSafeInteger(value)) throw new TypeError('DSID number must be a safe integer');
  if (!['string', 'number', 'bigint'].includes(typeof value) || !/^\d+$/.test(String(value))) throw new TypeError('DSID must be an unsigned decimal integer');
  const result = BigInt(value);
  if (result === 0n || result > 18446744073709551615n) throw new TypeError('DSID must be a nonzero uint64');
  return result.toString();
}
function base64(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(text);
}
function fromBase64(text) { return Uint8Array.from(atob(text), char => char.charCodeAt(0)); }

async function createSAPContext({ timeoutMs = 120_000 } = {}) {
  const worker = new Worker(new URL('./crypto-worker.js?mode=sap', import.meta.url));
  const pending = new Map();
  let closed = false;
  let nextID = 0;
  let tail = Promise.resolve();
  function close(error = new Error('SAP context closed')) {
    if (closed) return;
    closed = true;
    worker.terminate();
    for (const item of pending.values()) { clearTimeout(item.timer); item.reject(error); }
    pending.clear();
  }
  function wait(id) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => close(new Error('SAP context timed out')), timeoutMs);
      pending.set(id, { resolve, reject, timer });
    });
  }
  worker.onmessage = ({ data }) => {
    if (data.type === 'failure') { close(new Error(data.error)); return; }
    if (data.type !== 'result') return;
    const key = data.result.id === undefined && data.result.ready ? 'ready' : data.result.id;
    const item = pending.get(key);
    if (!item) return;
    clearTimeout(item.timer);
    pending.delete(key);
    if (data.result.error) item.reject(new Error(data.result.error));
    else item.resolve(data.result);
  };
  worker.onerror = event => close(new Error(event.message || 'SAP worker failed'));
  const ready = wait('ready');
  worker.postMessage({ type: 'init' });
  await ready;
  return {
    close,
    rpc(op, ...args) {
      const operation = tail.then(() => {
        if (closed) throw new Error('SAP context closed');
        const id = ++nextID;
        const result = wait(id);
        worker.postMessage({ type: 'rpc', request: { id, op, args } });
        return result;
      });
      tail = operation.catch(() => {});
      return operation;
    },
  };
}

// Network callbacks only exchange SAP setup bytes; signing stays in this worker.
export async function createSapSigner(guid, options = {}) {
  guid = guidValue(guid);
  const setupURL = options.setupURL ?? 'https://fpinit.itunes.apple.com/v1/signSapSetup/legacy';
  if (!['https://fpinit.itunes.apple.com/v1/signSapSetup', 'https://fpinit.itunes.apple.com/v1/signSapSetup/legacy'].includes(setupURL)) throw new Error('Unsupported SAP setup endpoint');
  async function request(url, init = {}) {
    const destination = options.proxyURL ? new URL(options.proxyURL, location.href) : new URL(url);
    if (options.proxyURL) { destination.search = ''; destination.searchParams.set('url', url); }
    const response = await (options.fetchImpl ?? fetch)(destination.href, init);
    if (!response.ok) throw new Error(`SAP setup HTTP ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  }
  const context = await createSAPContext(options);
  try {
    const certificate = await request('https://s.mzstatic.com/sap/setupCert.plist');
    const prepared = await context.rpc('prepare', guid, base64(certificate));
    const response = await request(setupURL, { method: 'POST', headers: { 'Content-Type': 'application/x-plist' }, body: fromBase64(prepared.requestBase64) });
    const completed = await context.rpc('finish', base64(response));
    if (!completed.ready) throw new Error('SAP setup did not complete');
  } catch (error) { context.close(error); throw error; }
  let closing;
  return {
    async sign(bodyBase64) {
      if (typeof bodyBase64 !== 'string' || !bodyBase64.length) throw new TypeError('Supply the exact request body as Base64');
      const result = await context.rpc('sign', bodyBase64);
      if (!result.signatureBase64) throw new Error('Empty SAP signature');
      return result.signatureBase64;
    },
    close() {
      return closing ??= (async () => {
        try { await context.rpc('close'); } finally { context.close(); }
      })();
    },
  };
}

// Every call creates its own StoreAgent context and does not touch SAP or ADI.
export async function generateKBSync(guid, dsid, options = {}) {
  guid = guidValue(guid);
  dsid = dsidValue(dsid);
  const context = await createSAPContext(options);
  try {
    const result = await context.rpc('kbsync', guid, dsid);
    if (!result.kbsyncBase64) throw new Error('Empty kbSync output');
    return result.kbsyncBase64;
  } finally { context.close(); }
}
export const sapGenerateKBSync = generateKBSync;

// Separate Worker, Go memory, guest, state and lifecycle from both SAP and kbSync.
export function createAMDGenerator(options = {}) {
  return createAMD({ ...options, embeddedArtifact: true,
    workerURL: new URL('./crypto-worker.js?mode=amd', import.meta.url) });
}
