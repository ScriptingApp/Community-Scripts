import { AbortController, fetch } from "scripting"
import { validateRelayAddress } from "../relay/address"
import { decodeAccount, decodeAccounts } from "./codec"
import { decodeSyncJob } from "./syncCodec"
import { waitForAccount } from "./wait"
import type { AccountClient, AccountRequest, StoreAccount } from "./types"
import type { LoginOperation } from "./login/types"

type Transport = typeof fetch
const responseMessage = async (response: Awaited<ReturnType<Transport>>): Promise<string> => {
  try {
    const envelope = await response.json() as { error?: { message?: unknown } }
    if (typeof envelope?.error?.message === "string") return envelope.error.message
  } catch { /* 非 JSON 错误仍保留 HTTP 状态。 */ }
  return `账号服务请求失败（${response.status}）`
}
// 地址逐次读取；拉取任务固定在创建它的中转地址，避免换域名后轮询串线。
export const createHttpAccountClient = (readRoot: () => string, transport: Transport = fetch, settings: { pollInterval?: number; syncTimeout?: number; requestTimeout?: number; readToken?: () => string; prepare?: (origin: string, signal?: AccountRequest["signal"]) => Promise<void>; login?: LoginOperation } = {}): AccountClient => {
  const root = (): string => validateRelayAddress(readRoot()).replace(/\/+$/, "")
  const request = async (method: string, path: string, body?: unknown, options?: AccountRequest, origin = root()): Promise<unknown> => {
    const controller = new AbortController(), abort = (): void => controller.abort()
    if (options?.signal?.aborted) throw new Error("请求已取消")
    const token = settings.readToken?.()
    options?.signal?.addEventListener("abort", abort)
    const timer = setTimeout(abort, settings.requestTimeout ?? 15000)
    try {
      const response = await transport(`${origin}/api/v1/store-accounts${path}`, {
        method, signal: controller.signal,
        headers: { "Content-Type": "application/json", "Accept": "application/json", "Cache-Control": "no-store", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        handleRedirect: async () => null,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      })
      if (!response.ok) throw new Error(await responseMessage(response))
      const envelope = await response.json() as { data: unknown }
      if (!envelope || !("data" in envelope)) throw new Error("账号服务返回格式不正确")
      return envelope.data
    } finally {
      clearTimeout(timer)
      options?.signal?.removeEventListener("abort", abort)
    }
  }
  const path = (id: string): string => `/${encodeURIComponent(id)}`
  const followRefresh = async (id: string, options: AccountRequest, origin: string, deadline: number): Promise<StoreAccount> => {
    let value = await request("POST", `${path(id)}/refresh`, undefined, options, origin)
    if (Date.now() >= deadline) throw new Error("拉取超时，请稍后刷新数据")
    // 兼容中转一次返回最终账号的同步实现，不伪造它的百分比。
    if (value && typeof value === "object" && "appleId" in value) return decodeAccount(value)
    let job = decodeSyncJob(value, id)
    const jobId = job.id
    while (true) {
      if (Date.now() >= deadline) throw new Error("拉取超时，请稍后刷新数据")
      options.onProgress?.({ state: job.state, message: job.message })
      if (job.state === "failed") throw new Error(job.message || "拉取未完成，请重试")
      if (job.state === "complete") return job.account!
      await waitForAccount(settings.pollInterval ?? 400, options?.signal)
      value = await request("GET", `${path(id)}/refresh/${encodeURIComponent(jobId)}`, undefined, options, origin)
      job = decodeSyncJob(value, id)
      if (job.id !== jobId) throw new Error("账号拉取任务不匹配")
    }
  }
  const refresh = async (id: string, options?: AccountRequest): Promise<StoreAccount> => {
    if (options?.signal?.aborted) throw new Error("请求已取消")
    const origin = root()
    if (settings.prepare) await settings.prepare(origin, options?.signal)
    if (options?.signal?.aborted) throw new Error("请求已取消")
    const controller = new AbortController(), abort = (): void => controller.abort()
    const duration = settings.syncTimeout ?? 60000, deadline = Date.now() + duration
    if (duration <= 0) throw new Error("拉取超时，请稍后刷新数据")
    let timedOut = false
    options?.signal?.addEventListener("abort", abort)
    const timer = setTimeout(() => { timedOut = true; controller.abort() }, duration)
    try { return await followRefresh(id, { ...options, signal: controller.signal }, origin, deadline) }
    catch (error) {
      if (timedOut) throw new Error("拉取超时，请稍后刷新数据")
      throw error
    } finally {
      clearTimeout(timer)
      options?.signal?.removeEventListener("abort", abort)
    }
  }
  const add: AccountClient["add"] = async (credentials, options) => {
    const origin = root()
    if (settings.prepare) await settings.prepare(origin, options?.signal)
    if (options?.signal?.aborted) throw new Error("请求已取消")
    if (!settings.login) return decodeAccount(await request("POST", "", credentials, options, origin))
    // 密码与验证码只交给本地登录；控制接口只收到已验证账号名、CK、AMD、GUID、kbSync 和公开设备参数。
    const materials = await settings.login(credentials, options?.signal)
    const imported = await request("POST", "/import", materials, options, origin) as { id?: unknown }
    if (!imported || typeof imported.id !== "string") throw new Error("中转未返回导入账号编号")
    const account = decodeAccounts(await request("GET", "", undefined, options, origin)).find(value => value.id === imported.id)
    if (!account) throw new Error("中转尚未返回已导入账号，请刷新列表")
    return account
  }
  return {
    list: async options => {
      const origin = root()
      if (settings.prepare) await settings.prepare(origin, options?.signal)
      return decodeAccounts(await request("GET", "", undefined, options, origin))
    },
    add,
    refresh,
    remove: async (id, options) => {
      const origin = root()
      if (settings.prepare) await settings.prepare(origin, options?.signal)
      await request("DELETE", path(id), undefined, options, origin)
    },
  }
}
