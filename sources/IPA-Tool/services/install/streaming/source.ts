import { fetch, type AbortSignal } from "scripting"
import { tr } from "../../../localization"
import { maximumZipRangeSize } from "./zipIndex"

const invalidAsset = () => new Error(tr("直装包已变更或不支持安全的分段读取"))
const interrupted = () => new Error(tr("直装下载已中断"))
const strongETag = (value: string | null): value is string => value !== null && /^"[^"]*"$/.test(value)

export const createDirectAsset = (url: string, totalSize: number, signal: AbortSignal) => {
  if (!url.startsWith("https://") || !Number.isSafeInteger(totalSize) || totalSize < 22) throw invalidAsset()
  let etag: string | undefined

  const open = async (start: number, end?: number) => {
    signal.throwIfAborted()
    const partial = end !== undefined
    const limit = end ?? totalSize - 1
    const headers: Record<string, string> = { "Accept-Encoding": "identity" }
    if (partial) headers.Range = `bytes=${start}-${limit}`
    if (etag) headers["If-Match"] = etag
    const response = await fetch(url, { signal, timeout: 90, headers })
    const reader = response.dataStream.getReader()
    try {
      const encoding = response.headers.get("content-encoding")
      const length = response.headers.get("content-length")
      const current = response.headers.get("etag")
      if (response.status !== (partial ? 206 : 200) ||
          (encoding !== null && encoding.toLowerCase() !== "identity") ||
          (length !== null && Number(length) !== limit - start + 1) ||
          (partial && response.headers.get("content-range") !== `bytes ${start}-${limit}/${totalSize}`) ||
          !strongETag(current) || (etag !== undefined && etag !== current)) throw invalidAsset()
      etag = current
      return reader
    } catch (error) {
      await reader.cancel().catch(() => {})
      reader.releaseLock()
      throw error
    }
  }

  return {
    read: async (offset: number, size: number) => {
      if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(size) || offset < 0 ||
          size <= 0 || size > maximumZipRangeSize || offset + size > totalSize) throw invalidAsset()
      const reader = await open(offset, offset + size - 1)
      let complete = false
      try {
        const chunks: Data[] = []
        let received = 0
        while (true) {
          signal.throwIfAborted()
          const next = await reader.read()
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
        if (!complete) await reader.cancel().catch(() => {})
        reader.releaseLock()
      }
    },

    async *stream(): AsyncGenerator<Data> {
      let offset = 0
      for (let attempt = 0; attempt < 2; attempt++) {
        const reader = await (offset ? open(offset, totalSize - 1) : open(0))
        let complete = false
        try {
          while (true) {
            signal.throwIfAborted()
            const next = await reader.read().catch(() => undefined)
            if (!next || next.done) {
              complete = !!next && offset === totalSize
              break
            }
            const chunk = next.value
            if (!chunk) throw interrupted()
            if (!chunk.size) continue
            offset += chunk.size
            if (offset > totalSize) throw invalidAsset()
            yield chunk
          }
        } finally {
          if (!complete) await reader.cancel().catch(() => {})
          reader.releaseLock()
        }
        if (complete) return
        signal.throwIfAborted()
        if (!offset || offset >= totalSize) break
      }
      throw interrupted()
    },
  }
}
