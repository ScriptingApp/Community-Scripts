// Compact AES-128 ECB/CBC with PKCS7 for Netease eapi/weapi.

const SBOX = new Uint8Array([
  0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
  0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
  0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
  0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
  0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
  0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
  0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
  0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
  0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
  0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
  0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
  0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
  0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
  0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
  0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
  0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16,
])

const RCON = new Uint8Array([0x00, 0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36])

function rotWord(w: number): number {
  return ((w << 8) | (w >>> 24)) >>> 0
}

function subWord(w: number): number {
  return (
    (SBOX[(w >>> 24) & 0xff] << 24) |
    (SBOX[(w >>> 16) & 0xff] << 16) |
    (SBOX[(w >>> 8) & 0xff] << 8) |
    SBOX[w & 0xff]
  ) >>> 0
}

function expandKey(key: Uint8Array): Uint32Array {
  const w = new Uint32Array(44)
  for (let i = 0; i < 4; i++) {
    w[i] =
      ((key[4 * i] << 24) |
        (key[4 * i + 1] << 16) |
        (key[4 * i + 2] << 8) |
        key[4 * i + 3]) >>> 0
  }
  for (let i = 4; i < 44; i++) {
    let temp = w[i - 1]
    if (i % 4 === 0) {
      temp = (subWord(rotWord(temp)) ^ (RCON[i / 4] << 24)) >>> 0
    }
    w[i] = (w[i - 4] ^ temp) >>> 0
  }
  return w
}

function addRoundKey(s: Uint8Array, w: Uint32Array, round: number) {
  for (let c = 0; c < 4; c++) {
    const word = w[round * 4 + c]
    s[c * 4] ^= (word >>> 24) & 0xff
    s[c * 4 + 1] ^= (word >>> 16) & 0xff
    s[c * 4 + 2] ^= (word >>> 8) & 0xff
    s[c * 4 + 3] ^= word & 0xff
  }
}

function subBytes(s: Uint8Array) {
  for (let i = 0; i < 16; i++) s[i] = SBOX[s[i]]
}

function shiftRows(s: Uint8Array) {
  let t = s[1]
  s[1] = s[5]
  s[5] = s[9]
  s[9] = s[13]
  s[13] = t

  t = s[2]
  s[2] = s[10]
  s[10] = t
  t = s[6]
  s[6] = s[14]
  s[14] = t

  t = s[15]
  s[15] = s[11]
  s[11] = s[7]
  s[7] = s[3]
  s[3] = t
}

function xtime(a: number): number {
  return ((a << 1) ^ ((a & 0x80) !== 0 ? 0x1b : 0)) & 0xff
}

function mixColumns(s: Uint8Array) {
  for (let c = 0; c < 4; c++) {
    const i = c * 4
    const a0 = s[i]
    const a1 = s[i + 1]
    const a2 = s[i + 2]
    const a3 = s[i + 3]
    const t = a0 ^ a1 ^ a2 ^ a3
    s[i] ^= t ^ xtime(a0 ^ a1)
    s[i + 1] ^= t ^ xtime(a1 ^ a2)
    s[i + 2] ^= t ^ xtime(a2 ^ a3)
    s[i + 3] ^= t ^ xtime(a3 ^ a0)
  }
}

function encryptBlock(input: Uint8Array, w: Uint32Array): Uint8Array {
  const s = input.slice()
  addRoundKey(s, w, 0)
  for (let round = 1; round < 10; round++) {
    subBytes(s)
    shiftRows(s)
    mixColumns(s)
    addRoundKey(s, w, round)
  }
  subBytes(s)
  shiftRows(s)
  addRoundKey(s, w, 10)
  return s
}

function pkcs7Pad(data: Uint8Array): Uint8Array {
  const pad = 16 - (data.length % 16)
  const out = new Uint8Array(data.length + pad)
  out.set(data)
  out.fill(pad, data.length)
  return out
}

function xorBlock(a: Uint8Array, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(16)
  for (let i = 0; i < 16; i++) out[i] = a[i] ^ b[i]
  return out
}

function encodeUtf8(text: string): Uint8Array {
  const data = Data.fromRawString(text) ?? Data.fromString(text)
  if (!data) return new Uint8Array()
  return data.toUint8Array() ?? new Uint8Array()
}

function keyBytes(key: string): Uint8Array {
  const bytes = encodeUtf8(key)
  if (bytes.length !== 16) {
    throw new Error(`AES key must be 16 bytes, got ${bytes.length}`)
  }
  return bytes
}

export function aesEcbEncrypt(text: string, key: string): Uint8Array {
  const w = expandKey(keyBytes(key))
  const padded = pkcs7Pad(encodeUtf8(text))
  const out = new Uint8Array(padded.length)
  for (let i = 0; i < padded.length; i += 16) {
    out.set(encryptBlock(padded.subarray(i, i + 16), w), i)
  }
  return out
}

export function aesCbcEncrypt(text: string, key: string, ivText: string): Uint8Array {
  const w = expandKey(keyBytes(key))
  const iv = keyBytes(ivText)
  const padded = pkcs7Pad(encodeUtf8(text))
  const out = new Uint8Array(padded.length)
  let prev = iv
  for (let i = 0; i < padded.length; i += 16) {
    const block = xorBlock(padded.subarray(i, i + 16), prev)
    const encrypted = encryptBlock(block, w)
    out.set(encrypted, i)
    prev = encrypted
  }
  return out
}

export function toHexUpper(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
    .join("")
}

export function toBase64(bytes: Uint8Array): string {
  const data = Data.fromUint8Array(bytes)
  if (!data) return ""
  return data.toBase64String()
}

export function randomString(length: number, alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"): string {
  let result = ""
  for (let i = 0; i < length; i++) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return result
}

export function md5Hex(text: string): string {
  const data = Data.fromRawString(text) ?? Data.fromString(text)
  if (!data) return ""
  return Crypto.md5(data).toHexString()
}
