import type { AbortSignal } from "scripting"
import type { DownloadTaskDown } from "../../../hooks/useAppsState"
import { tr } from "../../../localization"
import { plist } from "../../../utils/plist"
import type { StoreAuthorization } from "../../downloadMaterials"
import { getIPAAppRoot, getSinfDestinations } from "../../tool/ipaLayout"
import { buildTestFlightMetadata, readTestFlightSinf,
  type TestFlightAuthorization } from "../../tool/testFlightAuthorization"
import { crc32, invalidZip, localExtraSize, maximumMetadataSize, nativeData, readZipIndex, readZipPlist,
  type ReadZipRange, type ZipEntry } from "./zipIndex"

const frameSize = 16 * 1024
const encoder = new TextEncoder()

type RecordDetails = Pick<ZipEntry, "crc" | "compressed" | "expanded" | "method" | "mode" | "time" | "date">
type StreamEntry = { header: Data; content: Data | ZipEntry }

const integer = (number: number) => {
  const bytes = new Uint8Array(4)
  new DataView(bytes.buffer).setUint32(0, number, true)
  return nativeData(bytes)
}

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
  return nativeData(header)
}

const binaryPlist = (value: Record<string, unknown>) => {
  const bytes = plist.build(value, { format: "binary" })
  if (!(bytes instanceof Uint8Array) || bytes.length > maximumMetadataSize) throw invalidZip()
  return nativeData(bytes)
}

const storedRecord = (name: string, content: Data, checksum: number): StreamEntry => ({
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
  const entries = await readZipIndex(size, read)
  const root = getIPAAppRoot(entries.map(entry => entry.name))
  const infoEntry = entries.find(entry => entry.name === `${root}Info.plist`)
  if (!infoEntry) throw invalidZip()
  const info = await readZipPlist(infoEntry, read) as Record<string, unknown> | null
  if (info?.CFBundleIdentifier !== down.bundleId || !down.buildNumber || String(info?.CFBundleVersion) !== down.buildNumber)
    throw new Error(tr("直装包与目标构建不匹配"))
  const destinations = "metadata" in authorization
    ? storeSinfDestination(root, entries)
    : await testFlightSinfDestinations(root, entries, read)
  const stem = root.slice("Payload/".length, -".app/".length)
  const { metadata, metadataBytes, sinf } = streamAuthorization(down, authorization, stem)
  if (!sinf.size || sinf.size > maximumMetadataSize) throw invalidZip()
  const files = entries.filter(entry => entry.name.startsWith(root) && !entry.name.endsWith("/"))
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
  const records = [
    storedRecord("META-INF/", empty, 0),
    storedRecord("META-INF/com.apple.ZipMetadata.plist", zipMetadata, dataCrc(zipMetadata)),
    storedRecord(`${wrapper}/`, empty, 0),
    storedRecord(`${wrapper}/iTunesMetadata.plist`, metadataBytes, dataCrc(metadataBytes)),
    storedRecord(`${wrapper}/Payload/`, empty, 0),
    ...[...directories].sort().map(path => storedRecord(`${wrapper}/${path}`, empty, 0)),
    ...[...destinations].sort().map(path => storedRecord(`${wrapper}/${path}`, sinf, sinfCrc)),
    ...files.map(entry => ({ header: makeHeader(`${wrapper}/${entry.name}`, { ...entry, mode: entry.mode || 0o100644 }),
      content: entry })),
  ]
  const rawBytes = 4 + records.reduce((sum, { header, content }) =>
    sum + header.size + ("offset" in content ? content.compressed : content.size), 0)
  return {
    wrapper, metadata, sinf, expandedBytes, recordCount, sinfCount: destinations.size,
    wireBytes: rawBytes + Math.ceil(rawBytes / frameSize) * 4,
    stream: (source: AsyncIterable<Data>, signal?: AbortSignal) => streamRecords(source, size, records, signal),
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

async function* streamRecords(source: AsyncIterable<Data>, size: number, records: StreamEntry[], signal?: AbortSignal) {
  const cursor = new StreamCursor(source, signal)
  let pieces: Data[] = []
  let buffered = 0
  const takeFrame = () => {
    const frame = Data.combine([integer(buffered), ...pieces])
    pieces = []
    buffered = 0
    return frame
  }
  function* append(data: Data) {
    let offset = 0
    while (offset < data.size) {
      signal?.throwIfAborted()
      const count = Math.min(frameSize - buffered, data.size - offset)
      pieces.push(count === data.size ? data : data.slice(offset, offset + count))
      buffered += count
      offset += count
      if (buffered === frameSize) yield takeFrame()
    }
  }
  try {
    for (const { header, content } of records) {
      if ("offset" in content) {
        await cursor.discard(content.offset - cursor.position)
        const localHeader: Data[] = []
        for await (const part of cursor.read(30 + content.nameSize)) localHeader.push(part)
        await cursor.discard(localExtraSize(content, Data.combine(localHeader)))
        yield* append(header)
        for await (const part of cursor.read(content.compressed)) yield* append(part)
      } else {
        yield* append(header)
        yield* append(content)
      }
    }
    await cursor.finish(size)
    yield* append(integer(0x02014b50))
    if (buffered) yield takeFrame()
  } finally {
    await cursor.close()
  }
}
