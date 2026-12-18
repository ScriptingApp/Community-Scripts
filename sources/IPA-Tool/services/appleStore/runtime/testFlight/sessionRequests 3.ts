import type { AbortSignal } from "scripting"
import { tr } from "../../../../localization"
import { LoginError } from "../errors"
import { HTTPError } from "../request"
import { awaitWithAbort } from "./awaitWithAbort"
import { requestPage, type PageRequest, type Session } from "./protocol"
import { accountKey, invalidate, refresh, requireSession } from "./sessions"

type QueryCache = { generation: string; sessionId: string; entries: Map<string, string> }
const cacheLimit = 100
const caches = new Map<string, QueryCache>()

export const cancelledDownload = () => new Error(tr("TestFlight 下载请求已取消"))

export const clearQueryCache = (account: string, sessionId?: string) => {
  const key = accountKey(account)
  if (sessionId === undefined || caches.get(key)?.sessionId === sessionId) caches.delete(key)
}

export const assertCurrentSession = (session: Session, signal?: AbortSignal) => {
  signal?.throwIfAborted()
  requireSession(session.account, session.generation)
}

export const submitSessionPage = async (session: Session, path: string, init?: PageRequest, next?: URL) => {
  const signal = init?.signal
  signal?.throwIfAborted()
  const page = await requestPage(session, path, init, next)
  assertCurrentSession(session, signal)
  return page
}

const rejectRetry = (error: unknown, session: Session, signal?: AbortSignal): never => {
  if (!(error instanceof HTTPError)) throw error
  signal?.throwIfAborted()
  if (error.status === 401) {
    invalidate(session)
    throw new LoginError(tr("TestFlight 会话已失效，请重新登录"))
  }
  if (error.status === 403) throw new Error(tr("TestFlight 拒绝访问，请确认此账号的 App 或构建权限"))
  throw error
}

export const readSessionPage = async (original: Session, path: string, init?: PageRequest, next?: URL) => {
  const signal = init?.signal
  const session = requireSession(original.account, original.generation)
  const submit = (current: Session) => submitSessionPage(current, path, init, next)
  return submit(session).catch(async (error: unknown) => {
    if (!(error instanceof HTTPError) || ![401, 403].includes(error.status)) throw error
    signal?.throwIfAborted()
    if (error.status === 401) clearQueryCache(session.account, session.sessionId)
    const renewed = await awaitWithAbort(refresh(session), signal, cancelledDownload)
    return submit(renewed).catch((retryError: unknown) => rejectRetry(retryError, renewed, signal))
  })
}

export const queryInSession = async <Value,>(account: string, key: string[], load: (session: Session) => Promise<Value>) => {
  const session = requireSession(account)
  const cacheKey = JSON.stringify(key)
  let cache = caches.get(account)
  if (cache?.generation !== session.generation || cache.sessionId !== session.sessionId) {
    cache = { generation: session.generation, sessionId: session.sessionId, entries: new Map() }
    caches.set(account, cache)
  }
  const hit = cache.entries.get(cacheKey)
  if (hit !== undefined) return JSON.parse(hit) as Value
  const result = await load(session)
  const current = requireSession(session.account, session.generation)
  // 刷新／退出后，旧请求可以返回调用方，但不能回填新一代缓存。
  if (current.sessionId !== session.sessionId || caches.get(account) !== cache) return result
  cache.entries.delete(cacheKey)
  if (cache.entries.size >= cacheLimit) {
    const oldest = cache.entries.keys().next()
    if (!oldest.done) cache.entries.delete(oldest.value)
  }
  cache.entries.set(cacheKey, JSON.stringify(result))
  return result
}
