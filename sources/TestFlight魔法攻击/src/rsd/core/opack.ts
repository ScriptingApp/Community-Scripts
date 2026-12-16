// 有长度限制的 Apple OPACK 身份数据；线路标签遵循 idevice 提交 2bc58aae。
import { concat, utf8, fromUtf8 } from "./bytes"
export type OpackValue = boolean | number | string | Uint8Array | OpackValue[] | { [key: string]: OpackValue }
const LIMIT: number = 65535

export const encode = (value: OpackValue): Uint8Array => {
  let nodes: number = 0
  let size: number = 0
  const parts: Uint8Array[] = []
  const add = (bytes: Uint8Array): void => {
    size += bytes.length
    if (size > LIMIT) throw new Error("OPACK too large")
    parts.push(bytes)
  }
  const byte = (...bytes: number[]): void => add(new Uint8Array(bytes))
  const header = (length: number, base: number, extended: number): void => {
    if (length <= 32) return byte(base + length)
    if (length <= 255) return byte(extended, length)
    if (length <= LIMIT) return byte(extended + 1, length & 255, length >>> 8)
    throw new Error("OPACK item too large")
  }
  const data = (bytes: Uint8Array, base: number, extended: number): void => {
    header(bytes.length, base, extended)
    add(bytes)
  }
  const integer = (item: number): void => {
    if (!Number.isSafeInteger(item) || item < 0) throw new Error("Unsupported OPACK integer")
    if (item < 40) return byte(item + 8)
    if (item <= 255) return byte(0x30, item)
    const count: number = item <= 0xffffffff ? 4 : 8
    byte(count === 4 ? 0x32 : 0x33)
    const bytes: Uint8Array = new Uint8Array(count)
    for (let i: number = 0, n: number = item; i < count; i++, n = Math.floor(n / 256)) bytes[i] = n % 256
    add(bytes)
  }
  // 辅助函数捕获 write，但只在 write 初始化后调用。
  const array = (items: OpackValue[], depth: number): void => {
    byte(items.length < 15 ? 0xd0 + items.length : 0xdf)
    for (const child of items) write(child, depth + 1)
    if (items.length >= 15) byte(3)
  }
  const object = (item: { [key: string]: OpackValue }, depth: number): void => {
    const keys: string[] = Object.keys(item)
    byte(keys.length < 15 ? 0xe0 + keys.length : 0xef)
    for (const key of keys) {
      write(key, depth + 1)
      write(item[key], depth + 1)
    }
    if (keys.length >= 15) byte(3)
  }
  const write = (item: OpackValue, depth: number): void => {
    if (++nodes > 512 || depth > 16) throw new Error("OPACK structure too large")
    if (typeof item === "boolean") return byte(item ? 1 : 2)
    if (typeof item === "string") return data(utf8(item), 0x40, 0x61)
    if (item instanceof Uint8Array) return data(item, 0x70, 0x91)
    if (typeof item === "number") return integer(item)
    if (Array.isArray(item)) return array(item, depth)
    if (item && typeof item === "object") return object(item, depth)
    throw new Error("Unsupported OPACK value")
  }
  write(value, 0)
  return concat(...parts)
}

export const decode = (bytes: Uint8Array): OpackValue => {
  if (bytes.length > LIMIT) throw new Error("OPACK too large")
  let offset: number = 0
  let nodes: number = 0
  const take = (count: number): Uint8Array => {
    if (!Number.isSafeInteger(count) || count < 0 || count > bytes.length - offset) throw new Error("Truncated OPACK")
    const value: Uint8Array = bytes.slice(offset, offset + count)
    offset += count
    return value
  }
  const integer = (count: number): number => {
    const data: Uint8Array = take(count)
    let n: number = 0
    for (let i: number = count - 1; i >= 0; i--) n = n * 256 + data[i]
    if (!Number.isSafeInteger(n)) throw new Error("OPACK integer exceeds precision")
    return n
  }
  const integerWidth = (tag: number): number => {
    if (tag === 0x30) return 1
    if (tag === 0x32) return 4
    return 8
  }
  const container = (tag: number, depth: number): OpackValue => {
    const dictionary: boolean = tag >= 0xe0
    const indefinite: boolean = (tag & 15) === 15
    const count: number = indefinite ? 512 : tag & 15
    const array: OpackValue[] = []
    const object: { [key: string]: OpackValue } = Object.create(null)
    for (let i: number = 0; i < count; i++) {
      if (indefinite && bytes[offset] === 3) {
        offset++
        return dictionary ? object : array
      }
      const key: OpackValue = read(depth + 1)
      if (!dictionary) {
        array.push(key)
        continue
      }
      if (typeof key !== "string" || Object.prototype.hasOwnProperty.call(object, key)) throw new Error("Invalid OPACK dictionary key")
      object[key] = read(depth + 1)
    }
    if (indefinite) throw new Error("Unterminated OPACK container")
    return dictionary ? object : array
  }
  const read = (depth: number): OpackValue => {
    if (++nodes > 512 || depth > 16) throw new Error("OPACK structure too large")
    const tag: number = integer(1)
    if (tag === 1 || tag === 2) return tag === 1
    if (tag >= 8 && tag <= 0x2f) return tag - 8
    if (tag === 0x30 || tag === 0x32 || tag === 0x33) return integer(integerWidth(tag))
    if (tag >= 0x40 && tag <= 0x64) {
      const count: number = tag <= 0x60 ? tag - 0x40 : integer(2 ** (tag - 0x61))
      return fromUtf8(take(count))
    }
    if (tag >= 0x70 && tag <= 0x94) {
      const count: number = tag <= 0x90 ? tag - 0x70 : integer(2 ** (tag - 0x91))
      return take(count)
    }
    if (tag >= 0xd0 && tag <= 0xef) return container(tag, depth)
    throw new Error(`Unsupported OPACK tag ${tag}`)
  }
  const result: OpackValue = read(0)
  if (offset !== bytes.length) throw new Error("Trailing OPACK bytes")
  return result
}
