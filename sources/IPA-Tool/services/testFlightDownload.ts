import type { AbortSignal } from "scripting"
import { downloadCleanupReady, type DownloadTaskDown } from "../hooks/useAppsState"
import { downloadMaterials } from "../modules/DownloadMaterials"
import type { DownloadOutput } from "../modules/download"
import { ipaPath } from "../utils/downloadPaths"
import { taskTestFlightEnvironment } from "../utils/testFlightIdentity"
import { readDownloadGuid } from "./appleStore/runtime/testFlight/device"
import { recoverTestFlightOffset } from "./appleStore/runtime/testFlight/resume"
import { authorizeApp } from "./tool/ipa"
import { downloadMaterialKey } from "./downloadMaterials"
import { tr } from "../localization"

const maximumChunkSize = 1024 * 1024
let decryptorReady = Promise.resolve()

const reserveDecryptor = async (signal: AbortSignal) => {
  signal.throwIfAborted()
  const ready = decryptorReady
  const reservation = Promise.withResolvers<void>()
  decryptorReady = ready.then(() => reservation.promise)
  const cancelled = Promise.withResolvers<never>()
  const onAbort = () => cancelled.reject(signal.reason)
  signal.addEventListener("abort", onAbort)
  try {
    await Promise.race([ready, cancelled.promise])
    return reservation.resolve
  } catch (error) {
    reservation.resolve()
    throw error
  } finally {
    signal.removeEventListener("abort", onAbort)
  }
}

export const isTestFlightCryptoAvailable = () =>
  typeof __AssetCrypto__ !== "undefined" && typeof __AssetCrypto__?.openDecryptor === "function"

const assertTestFlightCryptoAvailable = () => {
  if (!isTestFlightCryptoAvailable())
    throw new Error(tr("仅支持TF最新版scripting"))
}

const readMetadata = (source: string | null): Record<string, unknown> | undefined => {
  if (source === null) return
  try {
    const value: unknown = JSON.parse(source)
    if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>
  } catch {}
  throw new Error(tr("TestFlight 已保存的元数据 JSON 损坏"))
}

export const testFlightOutput = (down: DownloadTaskDown, onPublished?: () => void): DownloadOutput =>
  (path, signal) => prepareOutput(down, path, signal, onPublished)

const prepareOutput = async (
  down: DownloadTaskDown, path: string, signal: AbortSignal,
  onPublished?: () => void,
): ReturnType<DownloadOutput> => {
  await downloadCleanupReady
  signal.throwIfAborted()
  const { accountEmail, externalVersionId, displayVersion, bundleId, url, totalSize } = down
  if (!accountEmail || !externalVersionId || !displayVersion || !bundleId)
    throw new Error(tr("TestFlight 任务缺少账号或构建信息"))
  if (!url?.trim() || !Number.isSafeInteger(totalSize) || !totalSize || totalSize < 0)
    throw new Error(tr("TestFlight 任务缺少已保存的下载信息，请删除任务后重新创建；本地文件未改动"))
  const key = downloadMaterialKey(down)
  const materials = key ? await downloadMaterials.get(key) : null
  signal.throwIfAborted()
  if (!materials?.sinf.trim()) throw new Error(tr("缺少已保存的 TestFlight 下载材料，本地文件未改动"))
  const { dpInfo, sinf, metadata } = materials
  const iTunesMetadata = readMetadata(metadata)
  if (FileManager.existsSync(ipaPath(down))) throw new Error(tr("已有同名 TestFlight IPA，请先移走旧文件"))

  const write = async (data: Data) => {
    if (data.size) await FileManager.appendData(path, data)
  }
  const environment = taskTestFlightEnvironment(down.tfEnvironment)
  const direct = environment === "default" || (environment === "mac" && dpInfo === null)
  const writer = direct
    ? directWriter(path, totalSize, write)
    : await decryptingWriter(path, { dpInfo, url, totalSize }, signal, write)
  let keepPartial = true
  let published = false
  return {
    url, totalSize, offset: writer.offset, append: writer.append,
    finish: async assertActive => {
      await writer.close()
      if ((await FileManager.stat(path)).size !== totalSize)
        throw new Error(tr("TestFlight 下载输出长度不匹配"))
      assertActive()
      keepPartial = false
      await authorizeApp(down, { sinf, iTunesMetadata }, assertActive, onPublished)
      published = true
    },
    abort: async () => {
      if (published) return
      try {
        await writer.close(true)
      } finally {
        if (!keepPartial && FileManager.existsSync(path)) await FileManager.remove(path)
      }
    },
  }
}

type StreamWriter = {
  offset: number
  append: (chunk: Data) => Promise<void>
  close: (aborted?: boolean) => Promise<void>
}
type WriteChunk = StreamWriter["append"]

const directWriter = (path: string, totalSize: number, write: WriteChunk): StreamWriter => {
  const offset = FileManager.existsSync(path) ? FileManager.statSync(path).size : 0
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > totalSize)
    throw new Error(tr("TestFlight 临时文件长度异常，未续写本地文件"))
  return { offset, append: write, close: async () => {} }
}

const decryptingWriter = async (
  path: string, descriptor: { dpInfo: string | null; url: string; totalSize: number },
  signal: AbortSignal, write: WriteChunk,
): Promise<StreamWriter> => {
  assertTestFlightCryptoAvailable()
  const savedGuid = readDownloadGuid()
  const release = await reserveDecryptor(signal)
  const { decryptor, offset } = await Promise.try(async () => {
    signal.throwIfAborted()
    const dpInfo = descriptor.dpInfo && Data.fromBase64String(descriptor.dpInfo)
    const guid = Data.fromHexString(savedGuid.replace(/:/g, ""))
    if (!dpInfo || guid?.size !== 6) throw new Error(tr("TestFlight 下载解密参数无效"))
    const offset = await recoverTestFlightOffset(path, descriptor, signal)
    signal.throwIfAborted()
    const open = (startOffset: number) => __AssetCrypto__.openDecryptor({
      format: "tfLegacy", dpInfo, guid, expectedByteCount: descriptor.totalSize,
      ...(startOffset ? { startOffset } : {}),
    })
    if (offset === descriptor.totalSize) return { offset, decryptor: undefined }
    return { offset, decryptor: await open(offset) }
  }).catch(error => {
    release()
    throw error
  })

  let closed = false
  return {
    offset,
    append: async chunk => {
      if (!decryptor) throw new Error(tr("TestFlight 下载已完整"))
      for (let offset = 0; offset < chunk.size; offset += maximumChunkSize) {
        signal.throwIfAborted()
        const block = chunk.size <= maximumChunkSize ? chunk : chunk.slice(offset, Math.min(offset + maximumChunkSize, chunk.size))
        await write(await decryptor.update(block))
      }
    },
    close: async aborted => {
      if (closed) return
      try {
        const tail = await decryptor?.close(aborted ? { abort: true } : undefined)
        closed = true
        if (!aborted && tail) await write(tail)
      } finally {
        if (aborted) closed = true
        release()
      }
    },
  }
}
