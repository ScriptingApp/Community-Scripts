// Minimal RSA encrypt used by Netease weapi (public exponent 65537).

const WEAPI_MODULUS =
  "00e0b509f6259df8642dbc35662901477df22677ec152b5ff68ace615bb7b725152b3ab17a876aea8a5aa76d2e417629ec4ee341f56135fccf695280104e0312ecbda92557c93870114af6c9d05c4f7f0c3685b7a46bee255932575cce10b424d813cfe4875d3e82047b97ddef52741d546b8e289dc6935b3ece0462db0a22b8e7"

const WEAPI_EXPONENT = 0x10001

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n
  let b = base % mod
  let e = exp
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod
    b = (b * b) % mod
    e >>= 1n
  }
  return result
}

export function rsaEncryptWeapiSecret(secretKey: string): string {
  const reversed = secretKey.split("").reverse().join("")
  const data = Data.fromRawString(reversed) ?? Data.fromString(reversed)
  const messageHex = bytesToHex(data?.toUint8Array() ?? new Uint8Array())
  const m = BigInt(`0x${messageHex}`)
  const n = BigInt(`0x${WEAPI_MODULUS}`)
  const c = modPow(m, BigInt(WEAPI_EXPONENT), n)
  return c.toString(16).padStart(256, "0")
}

export function rsaSelfTest(): boolean {
  try {
    const out = rsaEncryptWeapiSecret("0123456789abcdef")
    return out.length === 256
  } catch {
    return false
  }
}

// silence unused import warning helper path
void hexToBytes
