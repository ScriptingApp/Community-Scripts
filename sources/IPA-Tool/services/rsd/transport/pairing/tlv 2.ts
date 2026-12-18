export const encodeTLV = (...fields: [number, Uint8Array][]) => {
  const parts: Uint8Array[] = []
  for (const [tag, bytes] of fields) {
    if (!Number.isInteger(tag) || tag < 0 || tag > 255) throw new Error("RSD_PAIRING_REPLY")
    if (!bytes.length) parts.push(Uint8Array.of(tag, 0))
    for (let offset = 0; offset < bytes.length; offset += 255) {
      const chunk = bytes.subarray(offset, offset + 255)
      parts.push(Uint8Array.of(tag, chunk.length), chunk)
    }
  }
  return new Uint8Array(Buffer.concat(parts))
}

export const decodeTLV = (bytes: Uint8Array) => {
  const result = new Map<number, Uint8Array>()
  let previous: number | undefined
  for (let offset = 0; offset < bytes.length;) {
    const tag = bytes[offset]
    const length = bytes[offset + 1]
    if (offset + 2 > bytes.length || offset + 2 + length > bytes.length ||
        (result.has(tag) && previous !== tag)) throw new Error("RSD_PAIRING_REPLY")
    const part = bytes.subarray(offset + 2, offset + 2 + length)
    result.set(tag, new Uint8Array(Buffer.concat([result.get(tag) ?? new Uint8Array(), part])))
    previous = tag
    offset += length + 2
  }
  return result
}
