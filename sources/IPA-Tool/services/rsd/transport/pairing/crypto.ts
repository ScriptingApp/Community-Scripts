export const combine = (...parts: Uint8Array[]) => new Uint8Array(Buffer.concat(parts))
export const asBuffer = (bytes: Uint8Array) => new Uint8Array(bytes).buffer
export const utf8 = (text: string) => new TextEncoder().encode(text)
export const decode = (bytes: Uint8Array) => new TextDecoder("utf-8", { fatal: true }).decode(bytes)
export const digest = async (...parts: Uint8Array[]) =>
  new Uint8Array(await crypto.subtle.digest("SHA-512", asBuffer(combine(...parts))))

export const derive = async (key: Uint8Array, info: string, salt: Uint8Array = new Uint8Array()) => {
  const material = await crypto.subtle.importKey("raw", asBuffer(key), "HKDF", false, ["deriveBits"])
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-512", salt: asBuffer(salt), info: asBuffer(utf8(info)) }, material, 256,
  ))
}

const nonce = (label: string) => {
  const value = new Uint8Array(12)
  value.set(utf8(label), 4)
  return asBuffer(value)
}

export const encrypt = async (key: Uint8Array, label: string, bytes: Uint8Array) =>
  new Uint8Array(await crypto.chacha20Poly1305.encrypt({ key: asBuffer(key), nonce: nonce(label) }, asBuffer(bytes)))
export const decrypt = async (key: Uint8Array, label: string, bytes: Uint8Array) =>
  new Uint8Array(await crypto.chacha20Poly1305.decrypt({ key: asBuffer(key), nonce: nonce(label) }, asBuffer(bytes)))
