type Value = string | Uint8Array | Record<string, string | Uint8Array>

const encodeBytes = (value: string | Uint8Array) => {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value
  if (bytes.length > 255) throw new Error("RSD_PAIRING_REPLY")
  const base = typeof value === "string" ? 0x40 : 0x70
  const header = bytes.length <= 31 ? Uint8Array.of(base + bytes.length) : Uint8Array.of(base + 0x21, bytes.length)
  return new Uint8Array(Buffer.concat([header, bytes]))
}

export const encodePairingInfo = (value: Value): Uint8Array => {
  if (typeof value === "string" || value instanceof Uint8Array) return encodeBytes(value)
  const entries = Object.entries(value)
  if (entries.length >= 15) throw new Error("RSD_PAIRING_REPLY")
  return new Uint8Array(Buffer.concat([
    Uint8Array.of(0xe0 + entries.length), ...entries.flatMap(([key, item]) => [encodePairingInfo(key), encodePairingInfo(item)]),
  ]))
}

export const decodePairingInfo = (bytes: Uint8Array) => {
  let offset = 0
  const take = (length: number) => {
    if (!Number.isSafeInteger(length) || length < 0 || offset + length > bytes.length)
      throw new Error("RSD_PAIRING_REPLY")
    const value = bytes.subarray(offset, offset + length)
    offset += length
    return value
  }
  const unsigned = (length: number) => take(length).reduceRight((value, byte) => value * 256n + BigInt(byte), 0n)
  const read = (depth: number): unknown => {
    if (depth > 16) throw new Error("RSD_PAIRING_REPLY")
    const marker = take(1)[0]
    if (marker === 1 || marker === 2) return marker === 1
    if (marker === 4) return null
    if (marker >= 8 && marker <= 0x27) return marker - 8
    if (marker >= 0x30 && marker <= 0x33) return unsigned(1 << (marker - 0x30))
    if (marker === 0x35 || marker === 0x36) {
      const value = take(marker === 0x35 ? 4 : 8)
      const view = new DataView(value.buffer, value.byteOffset, value.byteLength)
      return marker === 0x35 ? view.getFloat32(0) : view.getFloat64(0)
    }
    const text = marker >= 0x40 && marker <= 0x64
    const data = marker >= 0x70 && marker <= 0x94
    if (marker === 0x60 || marker === 0x90) throw new Error("RSD_PAIRING_REPLY")
    if (text || data) {
      const base = text ? 0x40 : 0x70
      const kind = marker - base
      const length = kind <= 31 ? kind : Number(unsigned(1 << (kind - 0x21)))
      const value = take(length)
      return text ? new TextDecoder("utf-8", { fatal: true }).decode(value) : new Uint8Array(value)
    }
    const dictionary = marker >= 0xe0 && marker <= 0xef
    if (!dictionary && (marker < 0xd0 || marker > 0xdf)) throw new Error("RSD_PAIRING_REPLY")
    const count = marker & 15
    const entries: unknown[] = []
    const result: Record<string, unknown> = Object.create(null)
    for (let index = 0; count === 15 ? bytes[offset] !== 3 : index < count; index++) {
      const item = read(depth + 1)
      if (!dictionary) entries.push(item)
      else if (typeof item === "string") result[item] = read(depth + 1)
      else throw new Error("RSD_PAIRING_REPLY")
    }
    if (count === 15) take(1)
    return dictionary ? result : entries
  }
  const result = read(0)
  if (offset !== bytes.length || !result || typeof result !== "object" || Array.isArray(result))
    throw new Error("RSD_PAIRING_REPLY")
  return result as Record<string, unknown>
}
