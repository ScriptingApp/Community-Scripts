import { fetch, type AbortSignal, type ReadableStreamDefaultReader, type Response } from "scripting"
import { tr } from "../../../localization"
import { maximumZipRangeSize } from "./zipIndex"

const invalidAsset = () => new Error(tr("直装包已变更或不支持安全的分段读取"))
const interrupted = () => new Error(tr("直装下载已中断"))
const httpError = (status: number) => new Error(tr("下载错误 HTTP {0}", status))
const strongETag = (value: string | null): value is string => value !== null && /^"[^"]*"$/.test(value)
const retryableStatus = (status: number) => status === 408 || status === 429 || (status >= 500 && status < 600)

const cancelReader = async (reader: ReadableStreamDefaultReader<Data>) => {
  await reader.cancel().catch(() => {})
  reader.releaseLock()
}

const closeOnAbort = (reader: ReadableStreamDefaultReader<Data>, signal: AbortSignal) => {
  let cancellation: Promise<void> | undefined
  const cancel = () => cancellation ??= reader.cancel().catch(() => {})
  signal.addEventListener("abort", cancel)
  if (signal.aborted) void cancel()
  return async (complete: boolean) => {
    signal.removeEventListener("abort", cancel)
    if (!complete || cancellation) await cancel()
    reader.releaseLock()
  }
}

export const createDirectAsset = (url: string, totalSize: number, signal: AbortSignal) => {
  if (!url.startsWith("https://") || !Number.isSafeInteger(totalSize) || totalSize < 22) throw invalidAsset()
  let etag: string | undefined

  const request = async (start: number, end: number) => {
    signal.throwIfAborted()
    const headers: Record<string, string> = { "Accept-Encoding": "identity", Range: `bytes=${start}-${end}` }
    if (etag) headers["If-Match"] = etag
    return fetch(url, { signal, timeout: 90, headers })
  }

  const open = async (response: Response, start: number, end: number) => {
    const reader = response.dataStream.getReader()
    try {
      if (response.status < 200 || response.status >= 300) throw httpError(response.status)
      const encoding = response.headers.get("content-encoding")
      const length = response.headers.get("content-length")
      const current = response.headers.get("etag")
      if (response.status !== 206 ||
          (encoding !== null && encoding.toLowerCase() !== "identity") ||
          (length !== null && Number(length) !== end - start + 1) ||
          response.headers.get("content-range") !== `bytes ${start}-${end}/${totalSize}` ||
          !strongETag(current) || (etag !== undefined && etag !== current)) throw invalidAsset()
      etag = current
      return reader
    } catch (error) {
      await cancelReader(reader)
      throw error
    }
  }

  const openStream = async (offset: number, end: number, pause: (error: unknown) => Promise<void>) => {
    const response = await request(offset, end).catch(pause)
    if (!response) return
    if (!signal.aborted && !retryableStatus(response.status)) return open(response, offset, end)
    await cancelReader(response.dataStream.getReader())
    signal.throwIfAborted()
    await pause(httpError(response.status))
  }

  return {
    read: async (offset: number, size: number) => {
      if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(size) || offset < 0 ||
          size <= 0 || size > maximumZipRangeSize || offset + size > totalSize) throw invalidAsset()
      const end = offset + size - 1
      const reader = await open(await request(offset, end), offset, end)
      const close = closeOnAbort(reader, signal)
      let complete = false
      try {
        const chunks: Data[] = []
        let received = 0
        while (true) {
          signal.throwIfAborted()
          const next = await reader.read()
          signal.throwIfAborted()
          if (next.done) break
          const chunk = next.value
          if (!chunk) throw interrupted()
          received += chunk.size
          if (received > size) throw invalidAsset()
          if (chunk.size) chunks.push(chunk)
        }
        if (received !== size) throw interrupted()
        complete = true
        return chunks.length === 1 ? chunks[0] : Data.combine(chunks)
      } finally {
        await close(complete)
      }
    },

    async *stream(length: number, onFailure?: (error: unknown) => Promise<void>, tail?: Data): AsyncGenerator<Data> {
      const networkLength = length - (tail?.size ?? 0)
      if (!Number.isSafeInteger(length) || length <= 0 || length > totalSize || networkLength < 0) throw invalidAsset()
      let offset = 0
      const pause = async (error: unknown) => {
        signal.throwIfAborted()
        if (!onFailure || offset === networkLength) throw error
        await onFailure(error)
        signal.throwIfAborted()
      }
      while (networkLength) {
        const start = offset
        const reader = await openStream(offset, networkLength - 1, pause)
        if (!reader) continue
        const close = closeOnAbort(reader, signal)
        let complete = false
        let readFailure: { error: unknown } | undefined
        try {
          while (true) {
            signal.throwIfAborted()
            const next = await reader.read().catch(error => { readFailure = { error } })
            signal.throwIfAborted()
            if (!next) break
            if (next.done) {
              complete = offset === networkLength
              break
            }
            const chunk = next.value
            if (!chunk) throw interrupted()
            if (!chunk.size) continue
            offset += chunk.size
            if (offset > networkLength) throw invalidAsset()
            yield chunk
          }
        } finally {
          await close(complete)
        }
        if (complete) break
        if (readFailure) await pause(readFailure.error)
        else if (offset === start) await pause(interrupted())
      }
      signal.throwIfAborted()
      if (tail?.size) yield tail
    },
  }
}
