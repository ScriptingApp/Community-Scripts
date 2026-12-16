import { AbortController, fetch } from "scripting"
import type { KwaiAPIResponse, VideoItem, VideoProvider } from "./models"

const ENDPOINT = "https://api.123402.xyz/kwai/?type=json"
const REQUEST_TIMEOUT_SECONDS = 8
const RETRY_DELAYS_MS = [500, 1500] as const
const SEEN_URL_LIMIT = 300

export class VideoProviderError extends Error {
  constructor(
    message: string,
    readonly kind: "cancelled" | "network" | "http" | "business" | "invalid-data" | "duplicate",
    readonly retryable: boolean,
  ) {
    super(message)
    this.name = "VideoProviderError"
  }
}

export class KwaiVideoProvider implements VideoProvider {
  private activeController?: AbortController
  private readonly seenURLs = new Set<string>()
  private disposed = false

  async fetchNext(): Promise<VideoItem> {
    if (this.disposed) {
      throw new VideoProviderError("视频服务已停止", "cancelled", false)
    }

    let lastError: unknown
    const attempts = RETRY_DELAYS_MS.length + 1
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      if (attempt > 0) await this.delay(RETRY_DELAYS_MS[attempt - 1])
      if (this.disposed) {
        throw new VideoProviderError("视频请求已取消", "cancelled", false)
      }

      try {
        const item = await this.requestOnce()
        if (this.seenURLs.has(item.url)) {
          throw new VideoProviderError("接口返回了重复视频", "duplicate", true)
        }
        this.rememberURL(item.url)
        return item
      } catch (error) {
        lastError = error
        if (error instanceof VideoProviderError && !error.retryable) throw error
        if (attempt === attempts - 1) break
      }
    }

    if (lastError instanceof Error) throw lastError
    throw new VideoProviderError("获取随机视频失败", "network", true)
  }

  cancel(): void {
    this.disposed = true
    this.activeController?.abort()
    this.activeController = undefined
  }

  private async requestOnce(): Promise<VideoItem> {
    const controller = new AbortController()
    this.activeController?.abort()
    this.activeController = controller

    try {
      const response = await fetch(ENDPOINT, {
        method: "GET",
        headers: { Accept: "application/json" },
        timeout: REQUEST_TIMEOUT_SECONDS,
        signal: controller.signal,
        debugLabel: "随机短视频",
      })

      if (!response.ok) {
        const retryable = response.status === 408 || response.status === 429 || response.status >= 500
        throw new VideoProviderError(`随机视频请求失败：HTTP ${response.status}`, "http", retryable)
      }

      let payload: KwaiAPIResponse
      try {
        payload = (await response.json()) as KwaiAPIResponse
      } catch {
        throw new VideoProviderError("随机视频接口返回了无效 JSON", "invalid-data", false)
      }

      if (!payload || payload.code !== 200) {
        const message = typeof payload?.msg === "string" && payload.msg.length > 0
          ? payload.msg
          : "未知业务错误"
        throw new VideoProviderError(`随机视频接口失败：${message}`, "business", true)
      }

      const url = this.validHTTPSURL(payload.data?.url)
      if (!url) {
        throw new VideoProviderError("随机视频接口缺少有效的 HTTPS 视频地址", "invalid-data", false)
      }

      const source = this.nonEmptyString(payload.data?.source) ?? "未知来源"
      return {
        id: this.stableID(url),
        url,
        source,
        fetchedAt: Date.now(),
      }
    } catch (error) {
      if (this.disposed || this.errorName(error) === "AbortError") {
        throw new VideoProviderError("视频请求已取消", "cancelled", false)
      }
      if (error instanceof VideoProviderError) throw error
      throw new VideoProviderError(
        error instanceof Error ? `随机视频网络错误：${error.message}` : "随机视频网络错误",
        "network",
        true,
      )
    } finally {
      if (this.activeController === controller) this.activeController = undefined
    }
  }

  private rememberURL(url: string): void {
    this.seenURLs.add(url)
    while (this.seenURLs.size > SEEN_URL_LIMIT) {
      const oldest = this.seenURLs.values().next().value
      if (typeof oldest !== "string") break
      this.seenURLs.delete(oldest)
    }
  }

  private errorName(error: unknown): string | undefined {
    if (typeof error !== "object" || error === null || !("name" in error)) return undefined
    return typeof error.name === "string" ? error.name : undefined
  }

  private validHTTPSURL(value: unknown): string | undefined {
    const text = this.nonEmptyString(value)
    if (!text) return undefined
    try {
      const url = new URL(text)
      return url.protocol === "https:" ? url.toString() : undefined
    } catch {
      return undefined
    }
  }

  private nonEmptyString(value: unknown): string | undefined {
    return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined
  }

  private stableID(value: string): string {
    let hash = 2166136261
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index)
      hash = Math.imul(hash, 16777619)
    }
    return `kwai-${(hash >>> 0).toString(16).padStart(8, "0")}`
  }

  private delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds))
  }
}
