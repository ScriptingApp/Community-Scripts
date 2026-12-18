const objectMagic = 0x42133742
const messageMagic = 0x29b00b92
const headerSize = 24
export const maxXpcMessage = 4 * 1024 * 1024 + headerSize
const encoder = new TextEncoder()
const decoder = new TextDecoder("utf-8", { fatal: true })

export class XpcFileTransfer {
  constructor(readonly id: number, readonly bytes: number) {}
}

export class XpcUuid {
  constructor(readonly bytes: Uint8Array) {}
}

export const concatBytes = (...pieces: Uint8Array[]) => {
  const bytes = new Uint8Array(pieces.reduce((total, piece) => total + piece.length, 0))
  let offset = 0
  for (const piece of pieces) {
    bytes.set(piece, offset)
    offset += piece.length
  }
  return bytes
}

const word = (value: number) => {
  const bytes = new Uint8Array(4)
  new DataView(bytes.buffer).setUint32(0, value, true)
  return bytes
}
const padded = (size: number) => Math.ceil(size / 4) * 4
const terminated = (text: string) => {
  if (text.includes("\0")) throw new Error("IC_INVALID_XPC")
  const bytes = encoder.encode(text)
  return { bytes: concatBytes(bytes, new Uint8Array(padded(bytes.length + 1) - bytes.length)), size: bytes.length + 1 }
}

const encodeNumber = (value: number) => {
  if (!Number.isFinite(value)) throw new Error("IC_INVALID_XPC")
  const bytes = new Uint8Array(8)
  const view = new DataView(bytes.buffer)
  if (!Number.isInteger(value)) {
    view.setFloat64(0, value, true)
    return concatBytes(word(0x5000), bytes)
  }
  if (!Number.isSafeInteger(value)) throw new Error("IC_INVALID_XPC")
  view.setBigInt64(0, BigInt(value), true)
  return concatBytes(word(value < 0 ? 0x3000 : 0x4000), bytes)
}

const encode = (value: unknown, depth = 0): Uint8Array => {
  if (depth >= 32) throw new Error("IC_INVALID_XPC")
  if (value instanceof XpcFileTransfer) {
    const id = new Uint8Array(8)
    new DataView(id.buffer).setBigUint64(0, BigInt(value.id), true)
    return concatBytes(word(0x1a000), id, encode({ s: value.bytes }, depth + 1))
  }
  if (value instanceof XpcUuid && value.bytes.length !== 16) throw new Error("IC_INVALID_XPC")
  if (value instanceof XpcUuid) return concatBytes(word(0xa000), value.bytes)
  if (value === null) return word(0x1000)
  if (typeof value === "boolean") return concatBytes(word(0x2000), word(Number(value)))
  if (typeof value === "bigint" && value >= 0n && value <= 0xffffffffffffffffn) {
    const bytes = new Uint8Array(8)
    new DataView(bytes.buffer).setBigUint64(0, value, true)
    return concatBytes(word(0x4000), bytes)
  }
  if (typeof value === "number") return encodeNumber(value)
  if (typeof value === "string") {
    const { bytes, size } = terminated(value)
    return concatBytes(word(0x9000), word(size), bytes)
  }
  if (value instanceof Uint8Array)
    return concatBytes(word(0x8000), word(value.length), value, new Uint8Array(padded(value.length) - value.length))
  if (Array.isArray(value)) {
    const body = concatBytes(word(value.length), ...value.map(item => encode(item, depth + 1)))
    return concatBytes(word(0xe000), word(body.length), body)
  }
  if (!value || typeof value !== "object") throw new Error("IC_INVALID_XPC")
  const entries = Object.entries(value)
  const body = concatBytes(word(entries.length), ...entries.map(([key, item]) =>
    concatBytes(terminated(key).bytes, encode(item, depth + 1))))
  return concatBytes(word(0xf000), word(body.length), body)
}

export const encodeXpcMessage = (flags: number, body?: unknown) => {
  const payload = body === undefined ? new Uint8Array() : concatBytes(word(objectMagic), word(5), encode(body))
  if (payload.length + headerSize > maxXpcMessage) throw new Error("IC_INVALID_XPC")
  const bytes = new Uint8Array(headerSize + payload.length)
  const view = new DataView(bytes.buffer)
  view.setUint32(0, messageMagic, true)
  view.setUint32(4, flags, true)
  view.setBigUint64(8, BigInt(payload.length), true)
  view.setBigUint64(16, 1n, true)
  bytes.set(payload, headerSize)
  return bytes
}

const readObject = (bytes: Uint8Array) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let offset = 0
  const take = (size: number) => {
    if (size < 0 || offset + size > bytes.length) throw new Error("IC_INVALID_XPC")
    const start = offset
    offset += size
    return start
  }
  const uint32 = () => view.getUint32(take(4), true)
  const read = (depth: number): unknown => {
    if (depth >= 32) throw new Error("IC_INVALID_XPC")
    const type = uint32()
    switch (type) {
      case 0x1000: return null
      case 0x2000: return uint32() !== 0
      case 0x3000: return Number(view.getBigInt64(take(8), true))
      case 0x4000: {
        const value = view.getBigUint64(take(8), true)
        return value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value) : value
      }
      case 0x5000: return view.getFloat64(take(8), true)
      case 0x7000: return Number(view.getBigInt64(take(8), true) / 1_000_000n)
      case 0x8000:
      case 0x9000: {
        const size = uint32()
        const start = take(padded(size))
        if (type === 0x8000) return bytes.slice(start, start + size)
        if (!size || bytes[start + size - 1] !== 0) throw new Error("IC_INVALID_XPC")
        return decoder.decode(bytes.subarray(start, start + size - 1))
      }
      case 0xa000: {
        const start = take(16)
        return bytes.slice(start, start + 16)
      }
      case 0xe000:
      case 0xf000: {
        const length = uint32()
        const end = offset + length
        const count = uint32()
        if (end > bytes.length || count > 65536 || count * 4 > end - offset) throw new Error("IC_INVALID_XPC")
        const items: unknown[] = []
        const dictionary: Record<string, unknown> = Object.create(null)
        for (let index = 0; index < count; index++) {
          if (type === 0xe000) {
            items.push(read(depth + 1))
            continue
          }
          const nullByte = bytes.indexOf(0, offset)
          if (nullByte < offset || nullByte >= end) throw new Error("IC_INVALID_XPC")
          const key = decoder.decode(bytes.subarray(offset, nullByte))
          take(padded(nullByte - offset + 1))
          if (Object.hasOwn(dictionary, key)) throw new Error("IC_INVALID_XPC")
          dictionary[key] = read(depth + 1)
        }
        if (offset !== end) throw new Error("IC_INVALID_XPC")
        return type === 0xe000 ? items : dictionary
      }
      case 0x1a000: return { id: view.getBigUint64(take(8), true), value: read(depth + 1) }
      default: throw new Error("IC_INVALID_XPC")
    }
  }
  if (uint32() !== objectMagic || uint32() !== 5) throw new Error("IC_INVALID_XPC")
  const value = read(0)
  if (offset !== bytes.length) throw new Error("IC_INVALID_XPC")
  return value
}

export const decodeXpcMessage = (bytes: Uint8Array) => {
  if (bytes.length < headerSize) return
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const total = Number(view.getBigUint64(8, true)) + headerSize
  if (view.getUint32(0, true) !== messageMagic || total > maxXpcMessage) throw new Error("IC_INVALID_XPC")
  if (bytes.length < total) return
  return { consumed: total, value: total > headerSize ? readObject(bytes.subarray(headerSize, total)) : undefined }
}
