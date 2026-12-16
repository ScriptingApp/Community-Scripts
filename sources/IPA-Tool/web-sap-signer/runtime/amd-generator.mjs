// Browser API. No Node imports, local companion service, or native library.
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export async function createAMDGenerator({ guid, hostUUID, state, artifact, artifactURL, embeddedArtifact = false,
  workerURL = new URL('./adi-worker.js', import.meta.url), onState, timeoutMs = 120_000 } = {}) {
  guid = String(guid ?? '').replaceAll(':', '').toUpperCase();
  if (!/^[0-9A-F]{12}$/.test(guid)) throw new Error('GUID must contain six hexadecimal bytes');
  if (state) {
    if (state.version !== 1 || state.guid !== guid) throw new Error('Saved ADI state belongs to another GUID');
    if (hostUUID && hostUUID.toLowerCase() !== state.hostUUID.toLowerCase()) throw new Error('Saved hostUUID differs');
    hostUUID = state.hostUUID;
    if (state.filesystem?.hostUUID?.toLowerCase() !== hostUUID.toLowerCase()) throw new Error('Invalid ADI identity');
  }
  if (!UUID.test(hostUUID ?? '')) throw new Error('An explicit hostUUID or saved ADI state is required');
  if (!artifact && !embeddedArtifact) {
    const response = await fetch(artifactURL ?? new URL('./adid-x86_64', import.meta.url));
    if (!response.ok) throw new Error('Cannot load the supplied adid artifact');
    artifact = await response.arrayBuffer();
  }
  if (ArrayBuffer.isView(artifact)) artifact = artifact.buffer.slice(artifact.byteOffset, artifact.byteOffset + artifact.byteLength);
  if (!embeddedArtifact && !(artifact instanceof ArrayBuffer)) throw new TypeError('artifact must be an ArrayBuffer');
  const worker = new Worker(workerURL);
  let saved = state;
  let sequence = 0;
  let closed = false;
  let provisioning = false;
  let tail = Promise.resolve();
  const pending = new Map();
  function close(error = new Error('ADI generator closed')) {
    if (closed) return;
    closed = true;
    worker.terminate();
    for (const item of pending.values()) { clearTimeout(item.timer); item.reject(error); }
    pending.clear();
  }
  function wait(id) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => close(new Error('ADI worker timed out')), timeoutMs);
      pending.set(id, { resolve, reject, timer });
    });
  }
  worker.onmessage = ({ data }) => {
    if (data.type === 'failure') { close(new Error(data.error)); return; }
    if (data.type !== 'result') return;
    const key = data.result.ready ? 'ready' : data.result.id;
    const item = pending.get(key);
    if (!item) return;
    pending.delete(key);
    clearTimeout(item.timer);
    saved = { version: 1, guid, hostUUID, filesystem: data.state };
    Promise.resolve().then(() => onState?.(structuredClone(saved)))
      .then(() => item.resolve(data.result), error => { item.reject(error); close(error); });
  };
  worker.onerror = event => close(new Error(event.message || 'ADI worker failed'));
  const ready = wait('ready');
  worker.postMessage({ type: 'init', artifact, hostUUID, state: state?.filesystem }, artifact ? [artifact] : []);
  await ready;
  function rpc(op, input = {}) {
    const next = tail.then(() => {
      if (closed) throw new Error('ADI generator closed');
      const id = ++sequence;
      const result = wait(id);
      worker.postMessage({ type: 'rpc', request: { ...input, id, op } });
      return result;
    });
    tail = next.catch(() => {});
    return next;
  }
  return {
    rpc,
    async provision({ spBase64, finish } = {}) {
      if (provisioning) throw new Error('ADI provisioning is already in progress');
      if (typeof finish !== 'function') throw new TypeError('A provisioning finish exchange callback is required');
      provisioning = true;
      try {
        const started = await rpc('start', { dsid: '-1', spBase64 });
        if (started.error || started.status !== 0 || started.nativeStatus !== 0) throw new Error(started.error || 'ADI start failed');
        const reply = await finish({ guid, cpimBase64: started.cpimBase64 });
        const result = await rpc('finish', { session: started.session,
          settingInfoBase64: reply.settingInfoBase64, transportKeyBase64: reply.transportKeyBase64 });
        if (result.error || result.status !== 0 || result.nativeStatus !== 0) throw new Error(result.error || 'ADI finish failed');
        return true;
      } finally { provisioning = false; }
    },
    async headers() {
      if (provisioning) throw new Error('Complete ADI provisioning before generating headers');
      const result = await rpc('otp', { dsid: '-1' });
      if (result.error || result.nativeStatus !== 0 || result.status !== 0) {
        throw new Error(result.error || `ADI status ${result.status}; provisioning required`);
      }
      if (atob(result.machineIdBase64).length !== 60 || atob(result.otpBase64).length !== 24) throw new Error('Invalid ADI output');
      return { 'X-Apple-AMD-M': result.machineIdBase64, 'X-Apple-AMD': result.otpBase64 };
    },
    exportState() { return structuredClone(saved); },
    close,
  };
}
