import type { RequestInit } from "scripting"
import { getTestFlightHeaders } from "../appleHeaders"
import { LoginError } from "../errors"
import { HTTPError, request } from "../request"
import { readTestFlightResponse, TestFlightResponseError } from "./response"
import { targetHeaders, testFlightProfile, testFlightQueryProfile } from "./device"
import { tr } from "../../../../localization"

const origin = "https://testflight.apple.com"
const digestSuffix = "LWzxL71nAUJTbK9X54DDQU5KC6oTcBFuibEJXIZglPRkhCSmh68PREebiNDZXctOKXpIcOfbnndI2FjMveKfRYOLPfYFRTgua1vg"

export type SessionContext = {
  dsId: string
  deviceVendorId: string
  storeFrontIdentifier: string
  storeCookies: Record<string, string>
}

export type Session = SessionContext & {
  account: string
  generation: string
  accountId: string
  sessionId: string
  needsLogin?: boolean
}

export type PageRequest = RequestInit & { ifNoneMatch?: string; useQueryProfile?: boolean }

export class TestFlightSessionError extends LoginError {}

export const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : {}

export const text = (value: unknown) =>
  typeof value === "string" && value.trim() ? value
    : typeof value === "number" && Number.isSafeInteger(value) ? String(value) : undefined

export const decimalDSID = (value: unknown) => {
  const id = text(value)
  if (!id || !/^[1-9]\d{0,19}$/.test(id) || BigInt(id) > 0xffffffffffffffffn)
    throw new LoginError(tr("Apple 未返回有效的 TestFlight 账号编号"))
  return id
}

export const segment = (value: string) => {
  if (!/^[A-Za-z0-9_.~-]{1,256}$/.test(value) || value === "." || value === "..")
    throw new Error(tr("TestFlight 标识无效"))
  return value
}

export const appPath = (session: Session, appId: string, apiVersion = 2) =>
  `/v${apiVersion}/accounts/${segment(session.accountId)}/apps/${segment(appId)}`

const credentialsError = () => new TestFlightSessionError(tr("TestFlight 会话已失效，请重新登录"))

const send = async (url: URL, headers: ReturnType<typeof getTestFlightHeaders>, init: RequestInit, ifNoneMatch?: string) => {
  if (url.origin !== origin || url.username || url.password || url.hash)
    throw new Error(tr("TestFlight 请求地址无效"))
  const response = await request(url.href, {
    ...init,
    headers: { ...headers, ...init.headers, ...(ifNoneMatch && { "If-None-Match": ifNoneMatch }) },
    maxStatus: 599,
    timeout: 30,
    handleRedirect: async () => null,
  })
  return readTestFlightResponse(response, url, ifNoneMatch)
}

export const authenticate = async (context: SessionContext, expectedAccountId?: string) => {
  const dsId = decimalDSID(context.dsId)
  const fields = JSON.stringify({
    deviceModel: testFlightProfile.deviceModel,
    deviceName: testFlightProfile.deviceName,
    deviceVendorId: context.deviceVendorId,
    storeFrontIdentifier: context.storeFrontIdentifier,
    storeCookies: context.storeCookies,
  })
  const headers = getTestFlightHeaders({ ...testFlightProfile, storeFrontIdentifier: context.storeFrontIdentifier })
  const reply = await send(new URL("/v1/session/authenticate", origin), headers, {
    method: "POST",
    body: `{"dsId":${dsId},${fields.slice(1)}`,
  }).catch((error: unknown) => {
    if (error instanceof TestFlightResponseError ||
        (error instanceof HTTPError && [401, 403].includes(error.status)))
      throw new TestFlightSessionError(error.message)
    throw error
  })
  const data = record(reply.data)
  if (data.hasNewTermsAndConditions === true)
    throw new TestFlightSessionError(tr("请先在官方 TestFlight 接受新条款"))
  const { sessionId, accountId } = data
  if (typeof sessionId !== "string" || !sessionId.trim() || /[\r\n\0]/.test(sessionId) ||
      typeof accountId !== "string" || !accountId || (expectedAccountId && expectedAccountId !== accountId))
    throw credentialsError()
  return { sessionId, accountId: segment(accountId) }
}

export const requestPage = (
  session: Session, path: string,
  { ifNoneMatch, useQueryProfile, ...init }: PageRequest = {}, next?: URL,
) => {
  const url = next ?? new URL(path, origin)
  if (url.pathname !== path) throw new Error(tr("TestFlight 分页地址与当前查询不匹配"))
  const requestId = UUID.string().toUpperCase()
  const digestInput = Data.fromRawString(session.sessionId + requestId + session.dsId + digestSuffix)
  if (!digestInput) throw new Error(tr("无法生成 TestFlight 会话签名"))
  const query = useQueryProfile || !init.method || init.method === "GET"
  const profile = query ? testFlightQueryProfile : testFlightProfile
  const headers = getTestFlightHeaders({ ...profile, storeFrontIdentifier: session.storeFrontIdentifier })
  return send(url, headers, {
    ...init,
    headers: {
      ...(query ? targetHeaders(testFlightQueryProfile) : undefined),
      ...init.headers,
      "X-Session-Id": session.sessionId,
      "X-Request-Id": requestId,
      "X-Session-Digest": Crypto.sha1(digestInput).toHexString().toLowerCase(),
    },
  }, ifNoneMatch)
}

export type TestFlightPage = Awaited<ReturnType<typeof requestPage>>

const nextPage = (link: string | null, current: URL) => {
  const match = link?.match(/<([^>]+)>\s*;\s*rel\s*=\s*(?:"next"|next)(?=\s*[,;]|\s*$)/i)
  return match ? new URL(match[1], current.href) : undefined
}

export const followPages = async (first: TestFlightPage, load: (next: URL) => Promise<TestFlightPage>) => {
  const pages: TestFlightPage[] = []
  const seen = new Set<string>()
  for (let next = nextPage(first.link, first.url); next;) {
    if (seen.has(next.href) || seen.size >= 100) throw new Error(tr("TestFlight 分页响应无效"))
    seen.add(next.href)
    const page = await load(next)
    pages.push(page)
    next = nextPage(page.link, page.url)
  }
  return pages
}
