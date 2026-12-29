import { AppConfig } from "../../../../constants/AppConfig"
import { AppResources } from "../../../../constants/AppResources"
import type { AbortSignal } from "scripting"
import { TESTFLIGHT_NATIVE_AUTH_HEADERS } from "../appleHeaders"
import { getMac } from "../device"
import { LoginError } from "../errors"
import { authenticateNative, type LoginParams } from "../nativeLogin"
import { removeCatalogs } from "./catalogRepository"
import { authenticate, decimalDSID, record, TestFlightSessionError, type Session } from "./protocol"
import { accountIdentifier } from "../storeAccounts"
import { isTestFlightSessions } from "./sessionStorage"
import { tr } from "../../../../localization"

const loginKey = AppResources.testFlightLogin
const acceptedFailureCodes = new Set<unknown>([undefined, null, "", 0, "0", false])
const deniedFlags = new Set<unknown>([false, 0, "0", "false"])
const pendingLogins = new Map<string, object>()
const pendingRefresh = new Map<string, Promise<Session>>()
const removingAccounts = new Map<string, Promise<void>>()
const sessionListeners = new Set<() => void>()
let loginQueue = Promise.resolve()

export const notifyTestFlightAccountsChanged = () => sessionListeners.forEach(listener => listener())

const sessions = () => {
  const saved = Storage.get<unknown>(loginKey)
  return isTestFlightSessions(saved, Storage.get(AppResources.appleStoreMac)) ? saved.sessions : []
}
export const accountKey = accountIdentifier
export const accounts = (includeInvalid = false) => sessions()
  .filter(session => includeInvalid || !session.needsLogin)
  .map(session => session.account)
const sessionFor = (account: string) => sessions().find(row => accountKey(row.account) === accountKey(account))

const store = (sessions: Session[]) => {
  const deviceGuid = Storage.get<string>(AppResources.appleStoreMac)
  const value = { deviceGuid, sessions }
  if (!isTestFlightSessions(value, deviceGuid) || !Storage.set(loginKey, value))
    throw new LoginError(tr("无法保存 TestFlight 登录状态"))
}

const save = (session: Session) => {
  const rows = sessions()
  const index = rows.findIndex(row => accountKey(row.account) === accountKey(session.account))
  if (index < 0) rows.push(session)
  else rows[index] = session
  store(rows)
}

const remove = (account: string, owned: Session[]) => {
  const key = accountKey(account)
  pendingLogins.delete(key)
  const rows = sessions()
  const kept = rows.filter(session => accountKey(session.account) !== key ||
    !owned.some(original => session.generation === original.generation))
  if (kept.length !== rows.length) store(kept)
}

/** Settings deletion: fence auth work, delete every environment, then remove the session.
 * On SQLite failure keep the identity marked invalid so deletion can be retried.
 * Requests already on the wire are not aborted; their results fail requireSession/assertCurrent.
 */
export const removeAccountData = (account: string): Promise<void> => {
  const key = accountKey(account)
  const pending = removingAccounts.get(key)
  if (pending) return pending
  pendingLogins.delete(key)
  const task = Promise.resolve().then(async () => {
    const rows = sessions()
    const owned = rows.filter(session => accountKey(session.account) === key)
    if (owned.length) {
      store(rows.map(session => accountKey(session.account) === key ? { ...session, needsLogin: true } : session))
      notifyTestFlightAccountsChanged()
    }
    const identities = new Map(owned.map(session => [JSON.stringify([session.accountId, session.dsId]), session]))
    for (const session of identities.values()) await removeCatalogs(session.accountId, session.dsId)
    remove(key, owned)
  }).finally(() => { removingAccounts.delete(key) })
  removingAccounts.set(key, task)
  return task
}

const sameDevice = (guid: string) => Storage.get<string>(AppResources.appleStoreMac) === guid

export const requireSession = (account: string, generation?: string) => {
  const session = sessionFor(account)
  if (removingAccounts.has(accountKey(account)) || !session || session.needsLogin ||
      (generation && session.generation !== generation))
    throw new LoginError(tr("TestFlight 未登录或会话已变更，请重新登录或重试"))
  return session
}

export const signedInGeneration = (account: string) => {
  const session = sessionFor(account)
  return session && !session.needsLogin ? session.generation : undefined
}

export const onSessionsChanged = (listener: () => void) => {
  sessionListeners.add(listener)
  return () => { sessionListeners.delete(listener) }
}

export const invalidatePendingTestFlightLogins = () => pendingLogins.clear()

export const invalidate = (original: Session) => {
  if (removingAccounts.has(accountKey(original.account))) return
  const current = sessionFor(original.account)
  if (current?.generation !== original.generation || current.sessionId !== original.sessionId || current.needsLogin) return
  save({ ...current, needsLogin: true })
  notifyTestFlightAccountsChanged()
}

export const login = async ({ appleId, password, code }: LoginParams, signal?: AbortSignal) => {
  const account = accountKey(appleId)
  if (removingAccounts.has(account)) throw new LoginError(tr("TestFlight 账号正在删除，请稍后重试"))
  const verification = code?.trim()
  if (!account || !password) throw new LoginError(tr("请输入用户名、密码"))
  if (verification && !/^\d{6}$/.test(verification)) throw new LoginError(tr("请输入六位数字验证码"))

  const guid = getMac()
  const pending = {}
  pendingLogins.set(account, pending)
  const assertCurrent = () => {
    signal?.throwIfAborted()
    if (pendingLogins.get(account) !== pending) throw new LoginError(tr("TestFlight 登录已取消"))
    if (!sameDevice(guid)) throw new LoginError(tr("设备身份已重置，请重新登录 TestFlight"))
  }
  const task = loginQueue.then(async () => {
    assertCurrent()
    const prior = sessionFor(account)
    const { parsed, response, hasAmd } = await authenticateNative(
      { appleId: appleId.trim(), password, code: verification },
      { guid, headers: TESTFLIGHT_NATIVE_AUTH_HEADERS, useSignatureCache: AppConfig.experimental.sapSignCache },
    )
    assertCurrent()
    const result = record(parsed)
    const accountInfo = record(result.accountInfo)
    if (typeof accountInfo.appleId !== "string" || !accountInfo.appleId.trim() ||
        !acceptedFailureCodes.has(result.failureType) || deniedFlags.has(result["m-allowed"]))
      throw new LoginError(typeof result.customerMessage === "string" && result.customerMessage
        ? result.customerMessage
        : tr("Apple 未接受 TestFlight 登录，请检查账号、密码或验证码"))
    if (accountKey(accountInfo.appleId) !== account)
      throw new LoginError(tr("Apple 返回的账号与请求登录的 TestFlight 账号不匹配"))
    if (!hasAmd) throw new LoginError(tr("TestFlight 登录缺少设备验证凭据，请重新登录"))

    const storeCookies = Object.fromEntries(response.cookies
      .filter(cookie => cookie.domain === ".apple.com" && cookie.path === "/" && cookie.value &&
        (!cookie.expiresDate || cookie.expiresDate.getTime() > Date.now()))
      .map(cookie => [cookie.name, cookie.value]))
    const cookieDSID = Object.entries(storeCookies).find(([name]) => /^(?:x-)?dsid$/i.test(name))?.[1]
    const dsId = decimalDSID(result.dsPersonId ?? result.dsId ?? accountInfo.dsPersonId ??
      response.headers.get("x-dsid") ?? cookieDSID)
    if ((cookieDSID && cookieDSID !== dsId) ||
        !Object.keys(storeCookies).some(name => name.toLowerCase() === `mz_at_ssl-${dsId}`))
      throw new LoginError(tr("Apple 未返回匹配账号的 TestFlight 登录 Cookie"))
    const storeFrontIdentifier = response.headers.get("x-set-apple-store-front") ??
      response.headers.get("x-apple-request-store-front")
    if (!storeFrontIdentifier || !/^\d+-\d+(?:,\d+)?$/.test(storeFrontIdentifier))
      throw new LoginError(tr("Apple 未返回完整的 TestFlight 商店地区标识"))
    if (prior && dsId !== prior.dsId) throw new LoginError(tr("Apple 返回的账号与已保存的 TestFlight 账号不匹配"))

    const context = {
      dsId, storeCookies, storeFrontIdentifier,
      deviceVendorId: prior?.deviceVendorId ?? UUID.string().toUpperCase(),
    }
    assertCurrent()
    const session = await authenticate(context, prior?.accountId)
    assertCurrent()
    save({ ...context, ...session, account: appleId.trim(), generation: UUID.string() })
    notifyTestFlightAccountsChanged()
  })
  loginQueue = task.catch(() => undefined)
  try {
    await task
  } finally {
    if (pendingLogins.get(account) === pending) pendingLogins.delete(account)
  }
}

export const refresh = async (original: Session) => {
  const current = requireSession(original.account, original.generation)
  if (current.sessionId !== original.sessionId) return current

  const key = JSON.stringify([current.account, current.generation, current.sessionId])
  const pending = pendingRefresh.get(key)
  if (pending) return pending
  const task = authenticate(current, current.accountId).then(tokens => {
    const latest = requireSession(current.account, current.generation)
    if (latest.sessionId !== current.sessionId) return latest
    const renewed = { ...latest, ...tokens }
    save(renewed)
    return renewed
  }).catch((error: unknown) => {
    if (error instanceof TestFlightSessionError) invalidate(current)
    throw error
  })
  pendingRefresh.set(key, task)
  try {
    return await task
  } finally {
    pendingRefresh.delete(key)
  }
}
