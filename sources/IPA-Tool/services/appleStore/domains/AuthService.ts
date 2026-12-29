import type { AbortSignal } from "scripting"
import { AppResources } from "../../../constants/AppResources"
import { AppConfig } from "../../../constants/AppConfig"
import { nextAccountCardColor } from "../../../utils/accountCardColors"
import { formatAccountName } from "../../tool/formatAccountName"
import { getMac } from "../runtime/device"
import { getStoreCookieHeader } from "../runtime/appleHeaders"
import { LoginError, LoginVerificationRequiredError } from "../runtime/errors"
import { authenticateNative, type LoginParams } from "../runtime/nativeLogin"
import {
  accountIdentifier, advanceStoreAccountRevision, currentStoreAccount, isStorefrontId,
  readStoreAccounts, storeAccountRevision, writeStoreAccounts, type StoreAccount,
} from "../runtime/storeAccounts"
import { tr } from "../../../localization"

export type { LoginParams } from "../runtime/nativeLogin"

type AppleLoginResponse = {
  accountInfo?: {
    appleId?: string
    address?: { firstName?: string; lastName?: string }
    dsPersonId?: string
  }
  dsId?: string
  dsPersonId?: string
  passwordToken?: string
  failureType?: string
  customerMessage?: string
}

let identityRevision = 0
const removingAccounts = new Set<string>()
const reloginHint = () => tr("请删除该账号后重新登录")
const accountChanged = () => new LoginError(tr("❌Apple 账号已切换，请重新操作"))
export const invalidateStoreAccountOperations = () => { identityRevision++; advanceStoreAccountRevision() }

const validateLogin = (response: AppleLoginResponse, code?: string) => {
  const failed = Object.hasOwn(response, "failureType")
  if (!response.accountInfo && !failed && !response.customerMessage)
    throw new LoginError(tr("❌账号登录信息不完整（缺少 Apple ID）。{0}。", reloginHint()))
  if (response.accountInfo && !failed) return
  const message = [tr("❌登录失败"), response.failureType, response.customerMessage].join(",")
  if (!code && message.includes("MZFinance.BadLogin.Configurator_message"))
    throw new LoginVerificationRequiredError(message)
  throw new LoginError(message)
}

const authenticateStore = async (params: LoginParams, guid: string, signal?: AbortSignal) => {
  const { response, parsed: payload } = await authenticateNative(params, {
    guid, useSignatureCache: AppConfig.experimental.sapSignCache, signal,
  })
  signal?.throwIfAborted()
  const parsed = (payload ?? {}) as AppleLoginResponse
  validateLogin(parsed, params.code)
  const account = parsed.accountInfo?.appleId?.trim()
  if (!account) throw new LoginError(tr("❌Apple 返回的登录信息不完整（缺少 Apple ID）。{0}。", reloginHint()))
  return { response, parsed, account }
}

export class AuthService {
  static async #authenticate(params: LoginParams, guid: string, signal?: AbortSignal): Promise<Omit<StoreAccount, "cardColor">> {
    const { response, parsed, account } = await authenticateStore(params, guid, signal)
    const storefrontId = response.headers.get("x-set-apple-store-front") ??
      response.headers.get("x-apple-request-store-front")
    if (!isStorefrontId(storefrontId))
      throw new LoginError(tr("❌Apple 返回的登录信息不完整（缺少商店地区）。{0}。", reloginHint()))
    const dsPersonId = parsed.dsPersonId ?? parsed.dsId ?? parsed.accountInfo?.dsPersonId
    const { firstName, lastName } = parsed.accountInfo?.address ?? {}
    return {
      account, password: params.password, storefrontId,
      username: formatAccountName(firstName, lastName) || account,
      lastLogin: new Date().toLocaleString("zh-CN"),
      dsPersonId: dsPersonId === undefined ? undefined : String(dsPersonId),
      passwordToken: parsed.passwordToken,
      Cookie: getStoreCookieHeader(response.cookies),
    }
  }

  static async login(params?: LoginParams): Promise<StoreAccount> {
    if (!params) {
      const active = currentStoreAccount()
      if (!active) throw new LoginError(tr("❌未登录, 请先登录"))
      return active
    }
    const revision = storeAccountRevision()
    const accountKey = accountIdentifier(params.appleId)
    if (removingAccounts.has(accountKey)) throw accountChanged()
    const guid = getMac()
    const result = await this.#authenticate(params, guid)
    if (revision !== storeAccountRevision() || Storage.get(AppResources.appleStoreMac) !== guid) throw accountChanged()
    if (accountIdentifier(result.account) !== accountKey) throw accountChanged()
    const state = readStoreAccounts()
    const index = state.accounts.findIndex(row => accountIdentifier(row.account) === accountIdentifier(result.account))
    const row = {
      ...result,
      account: state.accounts[index]?.account ?? result.account,
      cardColor: state.accounts[index]?.cardColor ?? nextAccountCardColor(state.accounts),
    }
    const accounts = [...state.accounts]
    if (index < 0) accounts.push(row)
    else accounts[index] = row
    writeStoreAccounts({ accounts, currentAccountId: row.account })
    advanceStoreAccountRevision()
    return row
  }

  static assertActiveAccount(account?: string, revision = storeAccountRevision()): void {
    if (revision !== storeAccountRevision() || (account !== undefined && currentStoreAccount()?.account !== account))
      throw accountChanged()
  }

  static switchSession(account: string | null): void {
    const state = readStoreAccounts()
    if (state.currentAccountId === account) return
    if (account !== null && !state.accounts.some(row => row.account === account))
      throw new LoginError(tr("❌本地登录信息不完整（找不到已保存的登录会话）。{0}。", reloginHint()))
    writeStoreAccounts({ ...state, currentAccountId: account })
    advanceStoreAccountRevision()
  }

  static async removeSession(account: string, removeRelated: () => Promise<void>): Promise<void> {
    const key = accountIdentifier(account)
    if (removingAccounts.has(key)) throw accountChanged()
    const revision = identityRevision
    advanceStoreAccountRevision()
    removingAccounts.add(key)
    try {
      await removeRelated()
      if (revision !== identityRevision) throw accountChanged()
      const state = readStoreAccounts()
      const accounts = state.accounts.filter(row => row.account !== account)
      if (accounts.length === state.accounts.length) return
      const currentAccountId = state.currentAccountId === account ? accounts[0]?.account ?? null : state.currentAccountId
      writeStoreAccounts({ accounts, currentAccountId })
      advanceStoreAccountRevision()
    } finally {
      removingAccounts.delete(key)
    }
  }

  /** 仅取当前账号的新 Cookie，不保存会话或修改本地账号。 */
  static async fetchFreshCookie(
    expectedAccount: string, signal?: AbortSignal, revision = storeAccountRevision(),
  ): Promise<string> {
    const active = currentStoreAccount()
    if (active?.account !== expectedAccount || revision !== storeAccountRevision()) throw accountChanged()
    const guid = getMac()
    const { account, response } = await authenticateStore({ appleId: active.account, password: active.password }, guid, signal)
    this.assertActiveAccount(expectedAccount, revision)
    if (Storage.get(AppResources.appleStoreMac) !== guid) throw accountChanged()
    if (accountIdentifier(account) !== accountIdentifier(active.account))
      throw new LoginError(tr("❌刷新 Cookie 的账号与当前账号不一致"))
    const cookie = getStoreCookieHeader(response.cookies)
    if (!cookie) throw new LoginError(tr("商店会话不可用，请重新登录"))
    return cookie
  }

  static async refreshCookie(expectedAccount?: string, signal?: AbortSignal): Promise<StoreAccount> {
    signal?.throwIfAborted()
    this.assertActiveAccount(expectedAccount)
    const active = currentStoreAccount()
    if (!active) throw new LoginError(tr("❌未登录,刷新Cookie失败,请重新登录"))
    const revision = storeAccountRevision()
    const guid = getMac()
    const result = await this.#authenticate({ appleId: active.account, password: active.password }, guid, signal)
    signal?.throwIfAborted()
    if (revision !== storeAccountRevision() || Storage.get(AppResources.appleStoreMac) !== guid) throw accountChanged()
    if (accountIdentifier(result.account) !== accountIdentifier(active.account))
      throw new LoginError(tr("❌刷新 Cookie 的账号与当前账号不一致"))
    if (!result.Cookie) throw new LoginError(tr("商店会话不可用，请重新登录"))
    const state = readStoreAccounts()
    const current = currentStoreAccount(state)
    if (!current || current.account !== active.account) throw accountChanged()
    if (current.Cookie !== active.Cookie || current.password !== active.password) return current
    const row = { ...current, Cookie: result.Cookie, passwordToken: result.passwordToken,
      dsPersonId: result.dsPersonId, storefrontId: result.storefrontId }
    writeStoreAccounts({ ...state, accounts: state.accounts.map(item => item.account === row.account ? row : item) })
    return row
  }
}
