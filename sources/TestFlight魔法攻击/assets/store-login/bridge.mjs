// 登录桥：SAP 与 AMD 顺序占用运行时，避免两份模拟器内存同时常驻。
import { createAMDGenerator, createSapSigner, generateKBSync } from './crypto-api.mjs';
let identity;
let state;
let provisioning;
export const initialize = async (input, saved) => { identity = input; state = saved; };
const createAMD = () => createAMDGenerator({ ...identity, ...(state ? { state } : {}), onState: async next => {
  await window.webkit.messageHandlers.saveState.postMessage(next);
  state = next;
} });
const validate = result => {
  if (result.error || result.status !== 0 || result.nativeStatus !== 0) throw new Error('设备验证计算未完成');
  return result;
};
const operations = {
  kbSync: dsId => generateKBSync(identity.guid, dsId),
  headers: async () => {
    const amd = await createAMD();
    try {
      const result = await amd.rpc('otp', { dsid: '-1' });
      if (result.status === -45061) return null;
      validate(result);
      return { 'X-Apple-AMD-M': result.machineIdBase64, 'X-Apple-AMD': result.otpBase64 };
    } finally { amd.close(); }
  },
  sign: async body => {
    const signer = await createSapSigner(identity.guid, {
      setupURL: 'https://fpinit.itunes.apple.com/v1/signSapSetup',
      fetchImpl: async (url, options = {}) => {
        const bodyBase64 = options.body ? btoa(String.fromCharCode(...options.body)) : undefined;
        const reply = await window.webkit.messageHandlers.sapNetwork.postMessage({ url, method: options.method || 'GET', bodyBase64 });
        return { ok: reply.status >= 200 && reply.status < 300, status: reply.status,
          arrayBuffer: async () => Uint8Array.from(atob(reply.bodyBase64), character => character.charCodeAt(0)).buffer };
      },
    });
    try { return await signer.sign(body); } finally { await signer.close(); }
  },
  start: async challenge => {
    provisioning?.close();
    provisioning = await createAMD();
    return validate(await provisioning.rpc('start', { dsid: '-1', spBase64: challenge }));
  },
  finish: async input => {
    if (!provisioning) throw new Error('设备验证上下文已结束');
    try { validate(await provisioning.rpc('finish', input)); }
    finally { provisioning.close(); provisioning = null; }
  },
  decode: async body => {
    const raw = atob(body);
    if (raw.length > 4 * 1024 * 1024) throw new Error('登录响应超过大小限制');
    if (raw.startsWith('bplist00')) return decodeBinary(Uint8Array.from(raw, c => c.charCodeAt(0)));
    const document = new DOMParser().parseFromString(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))), 'application/xml');
    if (document.querySelector('parsererror') || document.documentElement.nodeName !== 'plist') throw new Error('商店响应不是有效的 plist');
    let count = 0;
    const decode = (node, depth = 0) => {
      if (!node || depth > 32 || ++count > 50000) throw new Error('商店响应结构无效');
      const value = node.textContent || '';
      if (['string', 'integer', 'date'].includes(node.nodeName)) return value;
      if (node.nodeName === 'data') return value.replace(/\s/g, '');
      if (node.nodeName === 'true') return true;
      if (node.nodeName === 'false') return false;
      if (node.nodeName === 'array') return [...node.children].map(child => decode(child, depth + 1));
      if (node.nodeName !== 'dict' || node.children.length % 2) throw new Error('商店响应结构无效');
      const entries = [...node.children];
      const result = Object.create(null);
      for (let i = 0; i < entries.length; i += 2) {
        if (entries[i].nodeName !== 'key') throw new Error('商店响应结构无效');
        result[entries[i].textContent] = decode(entries[i + 1], depth + 1);
      }
      return result;
    };
    return decode(document.documentElement.firstElementChild);
  },
};
export const invoke = async (operation, input) => {
  if (!Object.hasOwn(operations, operation)) throw new Error('登录运行时操作无效');
  return operations[operation](input);
};
// 二进制 plist 的整数始终按字符串交付，DSID 不经过有损 Number 转换。
const decodeBinary = bytes => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const integer = (offset, size) => {
    if (![1, 2, 4, 8, 16].includes(size) || offset < 0 || offset + size > bytes.length) throw new Error('商店二进制响应无效');
    let value = 0n;
    for (let i = offset; i < offset + size; i++) value = value * 256n + BigInt(bytes[i]);
    return value;
  };
  if (bytes.length < 40) throw new Error('商店二进制响应无效');
  const end = bytes.length - 32, offsetSize = bytes[end + 6], refSize = bytes[end + 7];
  const count = Number(integer(end + 8, 8)), top = Number(integer(end + 16, 8)), table = Number(integer(end + 24, 8));
  if (!Number.isSafeInteger(table) || count < 1 || count > 50000 || top >= count || table < 8 || table + count * offsetSize > end) throw new Error('商店二进制响应无效');
  let nodes = 0;
  const decode = (reference, depth = 0) => {
    if (!Number.isInteger(reference) || reference < 0 || reference >= count || depth > 32 || ++nodes > 50000) throw new Error('商店二进制响应无效');
    let offset = Number(integer(table + reference * offsetSize, offsetSize));
    if (offset < 8 || offset >= table) throw new Error('商店二进制响应无效');
    const tag = bytes[offset++], kind = tag >> 4, low = tag & 15;
    if (kind === 0) { if (low === 8) return false; if (low === 9) return true; return null; }
    if (kind === 1) { const size = 2 ** low, value = integer(offset, size); return (size === 8 && value >= 2n ** 63n ? value - 2n ** 64n : value).toString(); }
    if (kind === 2 && [2, 3].includes(low)) return low === 2 ? view.getFloat32(offset) : view.getFloat64(offset);
    let length = low;
    if (length === 15) {
      const marker = bytes[offset++];
      if (marker >> 4 !== 1) throw new Error('商店二进制响应无效');
      const size = 2 ** (marker & 15); length = Number(integer(offset, size)); offset += size;
    }
    const unit = kind === 6 ? 2 : [10, 13].includes(kind) ? refSize * (kind === 13 ? 2 : 1) : 1;
    if (!Number.isSafeInteger(length) || length < 0 || offset + length * unit > table) throw new Error('商店二进制响应无效');
    if (kind === 4) { let raw = ''; for (const byte of bytes.subarray(offset, offset + length)) raw += String.fromCharCode(byte); return btoa(raw); }
    if (kind === 5) return new TextDecoder().decode(bytes.subarray(offset, offset + length));
    if (kind === 6) return new TextDecoder('utf-16be').decode(bytes.subarray(offset, offset + length * 2));
    const ref = index => Number(integer(offset + index * refSize, refSize));
    if (kind === 10) return Array.from({ length }, (_, i) => decode(ref(i), depth + 1));
    if (kind !== 13) throw new Error('商店二进制响应类型无效');
    const result = Object.create(null);
    for (let i = 0; i < length; i++) {
      const key = decode(ref(i), depth + 1);
      if (typeof key !== 'string') throw new Error('商店二进制响应键无效');
      result[key] = decode(ref(i + length), depth + 1);
    }
    return result;
  };
  return decode(top);
};
