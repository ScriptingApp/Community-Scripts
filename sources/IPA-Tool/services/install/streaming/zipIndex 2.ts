import { tr } from "../../../localization"
import { plist } from "../../../utils/plist"

const endLength = 22
const zip64LocatorLength = 20
const zip64EndLength = 56
const minimumTailLength = endLength + zip64LocatorLength + zip64EndLength
const maximumZipTail = 0xffff + minimumTailLength
export const maximumMetadataSize = 1024 * 1024
export const maximumZipRangeSize = 8 * 1024 * 1024
const directoryHeaderLength = 46
const maximumDirectoryRecordLength = directoryHeaderLength + 3 * 0xffff
const invalidFlags = 1 | 0x40 | 0x2000
const decoder = new TextDecoder("utf-8", { fatal: true })

export type ReadZipRange = (offset: number, size: number) => Promise<Data>
export type ZipEntry = {
  name: string
  nameSize: number
  offset: number
  flags: number
  method: number
  time: number
  date: number
  crc: number
  compressed: number
  expanded: number
  mode: number
  limit: number
}

export const invalidZip = () => new Error(tr("直装包格式无效或不受支持"))

export const nativeData = (bytes: Uint8Array) => {
  const data = bytes.length ? Data.fromUint8Array(bytes) : Data.fromHexString("00")?.slice(0, 0)
  if (!data) throw invalidZip()
  return data
}

const zipBytes = (data: Data) => {
  const bytes = data.toUint8Array()
  if (!bytes || bytes.length !== data.size) throw invalidZip()
  return bytes
}

const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

const safeUint64 = (view: DataView, offset: number) => {
  const value = Number(view.getBigUint64(offset, true))
  if (!Number.isSafeInteger(value)) throw invalidZip()
  return value
}

const safeZipPath = (name: string) => !/[\\\x00-\x1f]/.test(name) &&
  name.replace(/\/$/, "").split("/").every(part => part && part !== "." && part !== "..")

const decodeName = (bytes: Uint8Array) => {
  try {
    const name = decoder.decode(bytes)
    if (safeZipPath(name)) return name
  } catch {}
  throw invalidZip()
}

const findEnd = (tail: Data, sourceSize: number) => {
  const bytes = zipBytes(tail)
  const view = viewOf(bytes)
  for (let index = bytes.length - endLength; index >= 0; index--) {
    if (view.getUint32(index, true) !== 0x06054b50 || index + endLength + view.getUint16(index + 20, true) !== bytes.length)
      continue
    const count = view.getUint16(index + 10, true)
    if (view.getUint16(index + 4, true) || view.getUint16(index + 6, true) || view.getUint16(index + 8, true) !== count)
      throw invalidZip()
    return { count, size: view.getUint32(index + 12, true), offset: view.getUint32(index + 16, true),
      position: sourceSize - bytes.length + index }
  }
}

const readZip64End = async (end: NonNullable<ReturnType<typeof findEnd>>, read: ReadZipRange) => {
  const locatorOffset = end.position - zip64LocatorLength
  if (locatorOffset < zip64EndLength) throw invalidZip()
  const locator = viewOf(zipBytes(await read(locatorOffset, zip64LocatorLength)))
  if (locator.getUint32(0, true) !== 0x07064b50 || locator.getUint32(4, true) !== 0 ||
      locator.getUint32(16, true) !== 1) throw invalidZip()
  const position = safeUint64(locator, 8)
  if (position > locatorOffset - zip64EndLength) throw invalidZip()
  const record = viewOf(zipBytes(await read(position, zip64EndLength)))
  if (record.getUint32(0, true) !== 0x06064b50 || safeUint64(record, 4) !== locatorOffset - position - 12 ||
      record.getUint32(16, true) || record.getUint32(20, true)) throw invalidZip()
  const count = safeUint64(record, 32)
  const size = safeUint64(record, 40)
  const offset = safeUint64(record, 48)
  if (safeUint64(record, 24) !== count || (end.count !== 0xffff && end.count !== count) ||
      (end.size !== 0xffffffff && end.size !== size) || (end.offset !== 0xffffffff && end.offset !== offset))
    throw invalidZip()
  return { count, size, offset, position }
}

export const readZipIndex = async (sourceSize: number, read: ReadZipRange) => {
  if (!Number.isSafeInteger(sourceSize) || sourceSize < endLength || sourceSize >= 0xffffffff) throw invalidZip()
  const tailOffset = Math.max(0, sourceSize - maximumZipTail)
  const tail = await read(tailOffset, sourceSize - tailOffset)
  const end = findEnd(tail, sourceSize)
  if (!end) throw invalidZip()

  const readWithTail: ReadZipRange = async (offset, size) => {
    const endOffset = offset + size
    if (endOffset <= tailOffset) return read(offset, size)
    if (offset >= tailOffset) return tail.slice(offset - tailOffset, endOffset - tailOffset)
    return Data.combine([await read(offset, tailOffset - offset), tail.slice(0, endOffset - tailOffset)])
  }
  const { offset, size, count, position } = end.offset + end.size === end.position ? end : await readZip64End(end, readWithTail)
  if (!count || count > Math.floor(size / directoryHeaderLength) || size !== position - offset)
    throw invalidZip()
  const entries: ZipEntry[] = []
  const names = new Set<string>()
  let bytes: Uint8Array = new Uint8Array()
  let view = viewOf(bytes)
  let pageStart = 0
  let cursor = 0
  for (let index = 0; index < count; index++) {
    const remaining = size - cursor
    if (remaining < directoryHeaderLength) throw invalidZip()
    if (bytes.length - (cursor - pageStart) < Math.min(remaining, maximumDirectoryRecordLength)) {
      pageStart = cursor
      const length = Math.min(remaining, maximumZipRangeSize)
      bytes = zipBytes(await readWithTail(offset + cursor, length))
      if (bytes.length !== length) throw invalidZip()
      view = viewOf(bytes)
    }
    const entryStart = cursor - pageStart
    if (view.getUint32(entryStart, true) !== 0x02014b50) throw invalidZip()
    const short = (field: number) => view.getUint16(entryStart + field, true)
    const long = (field: number) => view.getUint32(entryStart + field, true)
    const flags = short(8)
    const method = short(10)
    const compressed = long(20)
    const expanded = long(24)
    const nameSize = short(28)
    const mode = short(40)
    const localOffset = long(42)
    const nameStart = entryStart + directoryHeaderLength
    const recordEnd = cursor + directoryHeaderLength + nameSize + short(30) + short(32)
    if (recordEnd > size || !nameSize || flags & invalidFlags || short(34) || ![0, 8, 99].includes(method) ||
        compressed === 0xffffffff || expanded === 0xffffffff || method === 0 && compressed !== expanded ||
        localOffset + 30 + nameSize + compressed > offset) throw invalidZip()
    const name = decodeName(bytes.subarray(nameStart, nameStart + nameSize))
    const fileType = mode & 0o170000
    if (names.has(name) || fileType && fileType !== (name.endsWith("/") ? 0o040000 : 0o100000)) throw invalidZip()
    names.add(name)
    entries.push({ name, nameSize, offset: localOffset, flags, method, time: short(12), date: short(14),
      crc: long(16), compressed, expanded, mode, limit: offset })
    cursor = recordEnd
  }
  if (cursor !== size) throw invalidZip()
  entries.sort((first, second) => first.offset - second.offset)
  for (const [index, entry] of entries.entries()) {
    entry.limit = entries[index + 1]?.offset ?? offset
    if (entry.offset + 30 + entry.nameSize + entry.compressed > entry.limit) throw invalidZip()
  }
  return { entries, tailOffset, tail, read: readWithTail }
}

export const localExtraSize = (entry: ZipEntry, header: Data) => {
  const bytes = zipBytes(header)
  const view = viewOf(bytes)
  if (header.size !== 30 + entry.nameSize || view.getUint32(0, true) !== 0x04034b50 ||
      view.getUint16(6, true) !== entry.flags || view.getUint16(8, true) !== entry.method ||
      view.getUint16(26, true) !== entry.nameSize || decodeName(bytes.subarray(30)) !== entry.name ||
      (!(entry.flags & 8) && (view.getUint32(14, true) !== entry.crc || view.getUint32(18, true) !== entry.compressed ||
        view.getUint32(22, true) !== entry.expanded))) throw invalidZip()
  const extraSize = view.getUint16(28, true)
  if (entry.offset + header.size + extraSize + entry.compressed > entry.limit) throw invalidZip()
  return extraSize
}

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let crc = index
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  return crc
})

export const crc32 = (bytes: Uint8Array) => {
  let crc = 0xffffffff
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff]
  return (crc ^ 0xffffffff) >>> 0
}

export const checkZipPlistSize = (entry: ZipEntry) => {
  if (!entry.expanded || !entry.compressed || entry.expanded > maximumMetadataSize || entry.compressed > maximumMetadataSize)
    throw invalidZip()
}

export const decodeZipPlist = (entry: ZipEntry, compressed: Data) => {
  let data: Data
  try {
    data = entry.method === 0 ? compressed :
      compressed.decompressed(entry.method === 8 ? CompressionAlgorithm.zlib : CompressionAlgorithm.lzfse)
  } catch {
    throw invalidZip()
  }
  if (data.size !== entry.expanded) throw invalidZip()
  const bytes = zipBytes(data)
  if (crc32(bytes) !== entry.crc) throw invalidZip()
  return plist.parse(bytes)
}

export const readZipPlist = async (entry: ZipEntry, read: ReadZipRange) => {
  checkZipPlistSize(entry)
  const headerSize = 30 + entry.nameSize
  const candidate = await read(entry.offset, headerSize + entry.compressed)
  const extra = localExtraSize(entry, candidate.slice(0, headerSize))
  const start = headerSize + extra
  const available = Math.max(0, candidate.size - start)
  const remainder = entry.compressed - available
  if (!remainder) return decodeZipPlist(entry, candidate.slice(start))
  const missing = await read(entry.offset + start + available, remainder)
  return decodeZipPlist(entry, available ? Data.combine([candidate.slice(start), missing]) : missing)
}
