import type { AbortSignal } from "scripting"
import type { DownloadTaskDown } from "../../../hooks/useAppsState"
import { tr } from "../../../localization"
import { plist } from "../../../utils/plist"
import type { StoreAuthorization } from "../../downloadMaterials"
import { getIPAAppRoot, getSinfDestinations } from "../../tool/ipaLayout"
import { buildTestFlightMetadata, readTestFlightSinf,
  type TestFlightAuthorization } from "../../tool/testFlightAuthorization"
import { checkZipPlistSize, crc32, decodeZipPlist, invalidZip, localExtraSize, maximumMetadataSize,
  nativeData, readZipIndex, readZipPlist,
  type ReadZipRange, type ZipEntry } from "./zipIndex"

const frameSize = 64 * 1024 - 4
const batchSize = 32 * (frameSize + 4)
const encoder = new TextEncoder()

type RecordDetails = Pick<ZipEntry, "crc" | "compressed" | "expanded" | "method" | "mode" | "time" | "date">
type StoredRecord = { header: Uint8Array; content: Data }
type FileRecord = { header: Uint8Array; entry: ZipEntry }

const makeHeader = (name: string, details: RecordDetails) => {
  const path = encoder.encode(name)
  if (path.length > 65535) throw invalidZip()
  const header = new Uint8Array(36 + path.length)
  const view = new DataView(header.buffer)
  view.setUint32(0, 0x04034b50, true)
  view.setUint16(4, 20, true)
  view.setUint16(6, 0x800, true)
  view.setUint16(8, details.method, true)
  view.setUint16(10, details.time, true)
  view.setUint16(12, details.date, true)
  view.setUint32(14, details.crc, true)
  view.setUint32(18, details.compressed, true)
  view.setUint32(22, details.expanded, true)
  view.setUint16(26, path.length, true)
  view.setUint16(28, 6, true)
  header.set(path, 30)
  view.setUint16(30 + path.length, 0x5a53, true)
  view.setUint16(32 + path.length, 2, true)
  view.setUint16(34 + path.length, details.mode, true)
  return header
}

const binaryPlist = (value: Record<string, unknown>) => {
  const bytes = plist.build(value, { format: "binary" })
  if (!(bytes instanceof Uint8Array) || bytes.length > maximumMetadataSize) throw invalidZip()
  return nativeData(bytes)
}

const storedRecord = (name: string, content: Data, checksum: number): StoredRecord => ({
  content, header: makeHeader(name, { method: 0, crc: checksum, compressed: content.size, expanded: content.size,
    mode: name.endsWith("/") ? 0o40755 : 0o100644, date: 33, time: 0 }),
})

const dataCrc = (data: Data) => {
  const bytes = data.toUint8Array()
  if (!bytes) throw invalidZip()
  return crc32(bytes)
}

const streamAuthorization = (down: DownloadTaskDown, authorization: StoreAuthorization | TestFlightAuthorization,
  stem: string,
) => {
  if ("metadata" in authorization) {
    const metadataBytes = Data.fromRawString(authorization.metadata)
    if (!metadataBytes?.size || metadataBytes.size > maximumMetadataSize) throw invalidZip()
    const metadata = plist.parse(authorization.metadata)
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata))
      throw new Error(tr("商店下载响应缺少有效授权材料"))
    return { sinf: authorization.sinf, metadata: metadata as Record<string, unknown>, metadataBytes }
  }
  const sinf = readTestFlightSinf(authorization.sinf)
  if (!sinf?.size) throw new Error(tr("TestFlight 下载响应缺少有效 SINF"))
  const metadata = {
    ...buildTestFlightMetadata(down, authorization.iTunesMetadata),
    bundleDirectoryName: stem, bundleVersion: down.buildNumber, sourceApp: "com.apple.TestFlight",
  }
  Reflect.deleteProperty(metadata, "distributorInfo")
  return { sinf, metadata, metadataBytes: binaryPlist(metadata) }
}

const storeSinfDestination = (root: string, entries: ZipEntry[]) => {
  const prefix = `${root}SC_Info/`
  const paths = new Set(entries.flatMap(({ name }) => {
    if (!name.startsWith(prefix)) return []
    const file = name.slice(prefix.length)
    return /^[^/]+\.supp$/.test(file) ? [prefix + file.replace(/(?:\.v\d+)?\.supp$/, ".sinf")] : []
  }))
  if (paths.size !== 1) throw new Error(tr("无法推导商店安装包的 SINF 路径"))
  return paths
}

const testFlightSinfDestinations = async (root: string, entries: ZipEntry[], read: ReadZipRange) => {
  const manifest = entries.find(entry => entry.name === `${root}SC_Info/Manifest.plist`)
  if (!manifest) throw new Error(tr("TestFlight 包缺少主 App 的 Manifest.plist"))
  return getSinfDestinations(root, await readZipPlist(manifest, read))
}

export const prepareStreamPackage = async (
  down: DownloadTaskDown, authorization: StoreAuthorization | TestFlightAuthorization, size: number, read: ReadZipRange,
) => {
  const index = await readZipIndex(size, read)
  const { entries } = index
  const root = getIPAAppRoot(entries.map(entry => entry.name))
  const infoEntry = entries.find(entry => entry.name === `${root}Info.plist`)
  if (!infoEntry) throw invalidZip()
  checkZipPlistSize(infoEntry)
  const verifyBuild = (content: Data) => {
    const info = decodeZipPlist(infoEntry, content) as Record<string, unknown> | null
    if (info?.CFBundleIdentifier !== down.bundleId || !down.buildNumber || String(info?.CFBundleVersion) !== down.buildNumber)
      throw new Error(tr("直装包与目标构建不匹配"))
  }
  const destinations = "metadata" in authorization
    ? storeSinfDestination(root, entries)
    : await testFlightSinfDestinations(root, entries, index.read)
  const stem = root.slice("Payload/".length, -".app/".length)
  const { metadata, metadataBytes, sinf } = streamAuthorization(down, authorization, stem)
  if (!sinf.size || sinf.size > maximumMetadataSize) throw invalidZip()
  const files = entries.filter(entry => entry.name.startsWith(root) && !entry.name.endsWith("/"))
  const sourceLength = files[files.length - 1].limit
  const sourceTail = sourceLength > index.tailOffset ? index.tail.slice(0, sourceLength - index.tailOffset) : undefined
  const existingFiles = new Set(files.map(entry => entry.name))
  if (files.some(entry => entry.name.endsWith(".sinf"))) throw invalidZip()

  const directories = new Set<string>()
  for (const path of [...existingFiles, ...destinations]) {
    const parts = path.split("/")
    for (let depth = 2; depth < parts.length; depth++) {
      const directory = parts.slice(0, depth).join("/")
      if (existingFiles.has(directory)) throw invalidZip()
      directories.add(`${directory}/`)
    }
  }
  for (const path of destinations) if (directories.has(`${path}/`)) throw invalidZip()

  const wrapper = `${stem}.ipa`
  const expandedBytes = metadataBytes.size + sinf.size * destinations.size +
    files.reduce((sum, entry) => sum + entry.expanded, 0)
  const recordCount = directories.size + destinations.size + files.length + 3
  const zipMetadata = binaryPlist({
    Version: 2, StandardDirectoryPerms: 0o40755, StandardFilePerms: -32348,
    TotalUncompressedBytes: expandedBytes, RecordCount: recordCount,
  })
  const empty = nativeData(new Uint8Array())
  const sinfCrc = dataCrc(sinf)
  const prelude = [
    storedRecord("META-INF/", empty, 0),
    storedRecord("META-INF/com.apple.ZipMetadata.plist", zipMetadata, dataCrc(zipMetadata)),
    storedRecord(`${wrapper}/`, empty, 0),
    storedRecord(`${wrapper}/iTunesMetadata.plist`, metadataBytes, dataCrc(metadataBytes)),
    storedRecord(`${wrapper}/Payload/`, empty, 0),
    ...[...directories].sort().map(path => storedRecord(`${wrapper}/${path}`, empty, 0)),
    ...[...destinations].sort().map(path => storedRecord(`${wrapper}/${path}`, sinf, sinfCrc)),
  ]
  const records = files.map(entry => ({
    header: makeHeader(`${wrapper}/${entry.name}`, { ...entry, mode: entry.mode || 0o100644 }), entry,
  }))
  const rawBytes = 4 + prelude.reduce((sum, { header, content }) => sum + header.length + content.size, 0) +
    records.reduce((sum, { header, entry }) => sum + header.length + entry.compressed, 0)
  return {
    wrapper, metadata, sinf, expandedBytes, recordCount, sinfCount: destinations.size, sourceLength, sourceTail,
    wireBytes: rawBytes + Math.ceil(rawBytes / frameSize) * 4,
    stream: (source: AsyncIterable<Data>, signal?: AbortSignal) =>
      streamRecords(source, sourceLength, prelude, records, infoEntry, verifyBuild, signal),
  }
}

class StreamCursor {
  private readonly iterator: AsyncIterator<Data>
  private chunk: Data | undefined
  private offset = 0
  private ended = false
  position = 0

  constructor(source: AsyncIterable<Data>, private readonly signal?: AbortSignal) {
    this.iterator = source[Symbol.asyncIterator]()
  }

  async *read(length: number) {
    if (length < 0) throw invalidZip()
    while (length > 0) {
      this.signal?.throwIfAborted()
      if (!this.chunk || this.offset === this.chunk.size) {
        const next = await this.iterator.next()
        if (next.done) {
          this.ended = true
          throw invalidZip()
        }
        this.chunk = next.value
        this.offset = 0
        if (!this.chunk.size) continue
      }
      const count = Math.min(length, this.chunk.size - this.offset)
      const part = this.offset === 0 && count === this.chunk.size ? this.chunk : this.chunk.slice(this.offset, this.offset + count)
      this.offset += count
      this.position += count
      length -= count
      yield part
    }
  }

  async discard(length: number) {
    for await (const part of this.read(length)) void part
  }

  async take(length: number) {
    const parts: Data[] = []
    for await (const part of this.read(length)) parts.push(part)
    return parts.length === 1 ? parts[0] : Data.combine(parts)
  }

  async finish(size: number) {
    await this.discard(size - this.position)
    if (this.chunk && this.chunk.size !== this.offset) throw invalidZip()
    while (true) {
      const next = await this.iterator.next()
      if (next.done) {
        this.ended = true
        return
      }
      if (next.value.size) throw invalidZip()
    }
  }

  async close() {
    if (!this.ended) await this.iterator.return?.()
  }
}

async function* streamRecords(source: AsyncIterable<Data>, size: number, prelude: StoredRecord[], records: FileRecord[],
  infoEntry: ZipEntry, verifyBuild: (content: Data) => void, signal?: AbortSignal,
) {
  const cursor = new StreamCursor(source, signal)
  let chunk = new Uint8Array(frameSize + 4)
  let view = new DataView(chunk.buffer)
  let written = 0
  let frameBytes = 0
  const appendNative = (data: Data) => {
    if (!data.size) return []
    const bytes = data.toUint8Array()
    if (!bytes || bytes.length !== data.size) throw invalidZip()
    return append(bytes)
  }
  const sealFrame = () => {
    view.setUint32(written - frameBytes - 4, frameBytes, true)
    frameBytes = 0
  }
  function* append(bytes: Uint8Array) {
    for (let offset = 0; offset < bytes.length;) {
      signal?.throwIfAborted()
      if (!frameBytes) written += 4
      const count = Math.min(frameSize - frameBytes, bytes.length - offset)
      chunk.set(count === bytes.length ? bytes : bytes.subarray(offset, offset + count), written)
      written += count
      frameBytes += count
      offset += count
      if (frameBytes === frameSize) sealFrame()
      if (written !== chunk.length) continue
      yield chunk
      chunk = new Uint8Array(batchSize)
      view = new DataView(chunk.buffer)
      written = 0
    }
  }
  try {
    const firstPayload = records.findIndex(({ entry }) => entry.compressed > 0)
    for (const [index, { header, entry }] of records.entries()) {
      await cursor.discard(entry.offset - cursor.position)
      const localHeader = await cursor.take(30 + entry.nameSize)
      await cursor.discard(localExtraSize(entry, localHeader))
      if (index < firstPayload) continue
      const initial = entry === infoEntry ? await cursor.take(entry.compressed) :
        index === firstPayload ? await cursor.take(1) : undefined
      if (entry === infoEntry && initial) verifyBuild(initial)
      if (index === firstPayload) {
        for (const record of prelude) {
          yield* append(record.header)
          yield* appendNative(record.content)
        }
        for (let previous = 0; previous < index; previous++) yield* append(records[previous].header)
      }
      yield* append(header)
      if (initial) yield* appendNative(initial)
      for await (const part of cursor.read(entry.compressed - (initial?.size ?? 0))) yield* appendNative(part)
    }
    await cursor.finish(size)
    yield* append(Uint8Array.of(0x50, 0x4b, 0x01, 0x02))
    if (frameBytes) sealFrame()
    if (written) yield chunk.subarray(0, written)
  } finally {
    await cursor.close()
  }
}
