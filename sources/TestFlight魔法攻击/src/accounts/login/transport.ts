import { fetch } from "scripting"
import type { StoreTransport } from "./types"
import { logStoreLogin } from "./log"
import { storeRetryAfter } from "./response"
// Apple 请求由原生 fetch 发送，避免浏览器 CORS、UA 与 Set-Cookie 限制。
export const storeTransport: StoreTransport = async (url, headers, body, signal) => {
  const startedAt = Date.now(), request = url.endsWith("/finish") ? "finish" : "native"
  logStoreLogin("request-start", { request })
  try {
    const response = await fetch(url, { method: "POST", headers, body, signal, timeout: 30, handleRedirect: async () => null })
    const bytes = await response.arrayBuffer(), data = Data.fromArrayBuffer(bytes)!
    // 只识别已知的限流标记；绝不打印上游正文或未知错误文本。
    const appleError = response.status === 429 && bytes.byteLength <= 1024 && data.toRawString()?.includes("mzauth|global|all") ? "mzauth|global|all" : undefined
    logStoreLogin("request-complete", { request, status: response.status, bytes: bytes.byteLength, cookieCount: response.cookies.length,
      hasAMD: !!response.headers.get("x-apple-amd-action"), elapsedMs: Date.now() - startedAt,
      retryAfter: storeRetryAfter(response.headers.get("retry-after") ?? ""), appleError })
    return { status: response.status, header: name => response.headers.get(name), cookies: response.cookies,
      body: data.toBase64String() }
  } catch (error) {
    logStoreLogin("request-failed", { request, reason: signal?.aborted ? "cancelled" : "other", elapsedMs: Date.now() - startedAt })
    throw error
  }
}
