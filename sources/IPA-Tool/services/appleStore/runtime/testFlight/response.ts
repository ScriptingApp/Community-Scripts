import { HTTPError } from "../request"
import { tr } from "../../../../localization"

export class TestFlightResponseError extends Error {}
export class TestFlightUnavailableResponse extends HTTPError {}

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}

const mappedMessage = (code: unknown) => String(code) === "609"
  ? tr("TestFlight 注册设备数已达上限（609）。请使用当前下载账号打开官方 TestFlight，在设置中移除不再使用的设备，然后返回重试下载。")
  : undefined
const isSuccessCode = (code: unknown) => String(code) === "0" || String(code) === "100"

/** Known codes use our explanation; everything else keeps the server's original message. */
export const readTestFlightResponse = async (response: {
  status: number
  statusText: string
  headers: { get(name: string): string | null }
  text(): Promise<string>
}, url: URL, ifNoneMatch?: string) => {
  if (ifNoneMatch && response.status === 304)
    return { data: undefined, link: null, etag: null, notModified: true, url }

  const failedHTTP = response.status < 200 || response.status > 299
  const body = await response.text()
  let raw: unknown
  try {
    raw = JSON.parse(body)
  } catch (error) {
    if (!failedHTTP) throw error
    throw new HTTPError(response.status, body || `HTTP ${response.status} ${response.statusText}`, response.headers.get("retry-after"))
  }
  const envelope = record(raw)
  const messages = Array.isArray(envelope.messages) ? envelope.messages.map(record) : []
  const errors = [
    ...(envelope.error && !isSuccessCode(record(envelope.error).code) ? [record(envelope.error)] : []),
    ...messages.filter(message => message.messageType === "ERROR" ||
      (!message.messageType && ((failedHTTP && !isSuccessCode(message.code)) || !!mappedMessage(message.code)))),
  ]
  const explanations = errors.map(error => mappedMessage(error.code) ||
    (typeof error.message === "string" ? error.message : "")).filter(Boolean)
  const message = explanations.join("\n") ||
    (typeof envelope.message === "string" ? envelope.message : "") ||
    (typeof envelope.error === "string" ? envelope.error : "") || body
  if (failedHTTP) {
    const retryAfter = response.headers.get("retry-after")
    if (response.status === 404 && messages.some(entry =>
      entry.messageType === "ERROR" && (entry.code === 200 || entry.code === "200")))
      throw new TestFlightUnavailableResponse(response.status, message, retryAfter)
    // Keep 401/403 typed so existing session refresh still works; keep the message too.
    if (![401, 403].includes(response.status) && errors.some(error => !!mappedMessage(error.code)))
      throw new Error(message)
    throw new HTTPError(response.status, message, retryAfter)
  }
  if (errors.length) {
    if (errors.some(error => !!mappedMessage(error.code))) throw new Error(message)
    throw new TestFlightResponseError(message)
  }
  return {
    data: envelope.data ?? raw, link: response.headers.get("link"),
    etag: response.headers.get("etag"), notModified: false, url,
  }
}
