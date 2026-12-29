import { plist } from "./plist"
import { tr } from "../localization"
const plistLimit = 1024 * 1024

export type ArchiveWithOptionalStreaming = Archive & {
  extractStream?: (entryPath: string) => AsyncIterable<Data>
}

export const readArchivePlist = <T,>(archive: Archive, path: string): T => {
  const entry = archive.getEntry(path)
  if (!entry || entry.uncompressedSize > plistLimit) throw new Error(tr("包内元数据缺失或过大：{0}", path))
  const chunks: Data[] = []
  archive.extractSync(path, chunk => chunks.push(chunk))
  const bytes = Data.combine(chunks).toUint8Array()
  if (!bytes) throw new Error(tr("包内元数据为空：{0}", path))
  return plist.parse(bytes) as T
}

const readCompressedMember = `
import base64, io, json, os, struct, zipfile

class BoundedReader(io.BufferedReader):
    def read(self, size=-1):
        if size < 0:
            size = os.fstat(self.fileno()).st_size - self.tell()
        if not 0 <= size <= 16 * 1024 * 1024:
            raise ValueError("ZIP directory is too large")
        return super().read(size)

params = json.loads(os.environ["SCRIPTING_QUERY_PARAMETERS"])
with BoundedReader(io.FileIO(params["path"])) as source, zipfile.ZipFile(source) as archive:
    member = archive.getinfo(params["member"])
    if member.compress_type != 99 or member.flag_bits & 65 or not (
        0 < member.compress_size <= params["limit"]
        and member.file_size == params["size"]
    ):
        raise ValueError("Invalid Apple LZFSE member")
    source.seek(member.header_offset)
    header = source.read(30)
    flags, method = struct.unpack_from("<HH", header, 6)
    name_size, extra_size = struct.unpack_from("<HH", header, 26)
    name = member.filename.encode("utf-8" if flags & 2048 else "cp437")
    if header[:4] != b"PK\\x03\\x04" or method != 99 or flags & 65 or source.read(name_size) != name:
        raise ValueError("Invalid local ZIP header")
    source.seek(extra_size, os.SEEK_CUR)
    compressed = source.read(member.compress_size)
    if len(compressed) != member.compress_size:
        raise ValueError("Truncated Apple LZFSE member")
    print(json.dumps({"data": base64.b64encode(compressed).decode("ascii"), "crc": member.CRC}))
`

const crc32 = (bytes: Uint8Array) => {
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return (crc ^ 0xffffffff) >>> 0
}

const readLzfsePlist = async <T,>(archive: Archive, member: string): Promise<T> => {
  const size = archive.getEntry(member)?.uncompressedSize
  if (!size || size > plistLimit) throw new Error(tr("TestFlight 包内 Plist 缺失或过大：{0}", member))

  const result = await Python.run(readCompressedMember, {
    queryParameters: { path: archive.path, member, size, limit: plistLimit },
  })
  if (result.exitCode !== 0) throw new Error(tr("无法读取 TestFlight LZFSE Plist：{0}", member))

  const { data, crc } = JSON.parse(result.output) as { data: string; crc: number }
  const bytes = Data.fromBase64String(data)?.decompressed(CompressionAlgorithm.lzfse).toUint8Array()
  if (bytes?.length !== size || crc32(bytes) !== crc)
    throw new Error(tr("TestFlight 包内 Plist 长度或 CRC 校验失败：{0}", member))
  return plist.parse(bytes) as T
}

export const readTestFlightPlist = async <T,>(archive: ArchiveWithOptionalStreaming, path: string): Promise<T> => {
  if (typeof archive.extractStream === "function") {
    const expected = archive.getEntry(path)?.uncompressedSize
    if (!expected || expected > plistLimit) throw new Error(tr("TestFlight 包内 Plist 缺失或过大：{0}", path))
    const chunks: Data[] = []
    let size = 0
    for await (const chunk of archive.extractStream(path)) {
      size += chunk.size
      if (size > expected) throw new Error(tr("TestFlight 包内 Plist 长度无效：{0}", path))
      chunks.push(chunk)
    }
    if (size !== expected) throw new Error(tr("TestFlight 包内 Plist 长度无效：{0}", path))
    const bytes = Data.combine(chunks).toUint8Array()
    if (!bytes) throw new Error(tr("TestFlight 包内 Plist 为空：{0}", path))
    return plist.parse(bytes) as T
  }
  try {
    return readArchivePlist<T>(archive, path)
  } catch {
    return readLzfsePlist<T>(archive, path)
  }
}
