import { fetch, type RequestInit } from "scripting"

export type RequestOptions = RequestInit & { maxStatus?: number }

export class HTTPError extends Error {
  constructor(readonly status: number, message: string, readonly retryAfter?: string | null) {
    super(message)
  }
}

/** 发起原生请求，并保留项目现有的 200–307 状态检查。 */
export const request = async (url: string, { maxStatus = 307, ...options }: RequestOptions = {}) => {
  const response = await fetch(url, options)
  if (response.status >= 200 && response.status <= maxStatus) return response

  const statusText = response.statusText ? ` ${response.statusText}` : ""
  throw new HTTPError(response.status, `HTTP ${response.status}${statusText}: ${url}`, response.headers.get("retry-after"))
}
