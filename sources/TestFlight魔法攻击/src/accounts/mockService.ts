import { sampleAccounts, sampleAppData } from "./fixtures"
import type { AccountSyncJob, StoreAccount } from "./types"

type Request = { method: string; path: string; body?: unknown }
type Reply = { status: number; body: { data?: unknown; error?: { code: string; message: string } } }
type Job = { snapshot: AccountSyncJob; started: number; duration: number }
const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T
const success = (data: unknown, status = 200): Reply => ({ status, body: { data: copy(data) } })
const failure = (status: number, code: string, message: string): Reply => ({ status, body: { error: { code, message } } })
// 同一份路由可由内存 transport 或测试 HTTP 服务器承载；不保留密码。
export const createMockAccountService = ({ duration }: { duration?: number } = {}) => {
  let records = sampleAccounts(), nextId = 1, nextJob = 1
  const jobs = new Map<string, Job>()
  const settle = (job: Job): void => {
    if (job.snapshot.state !== "running") return
    const elapsed = Date.now() - job.started
    const account = records.find(item => item.id === job.snapshot.accountId)!
    if (elapsed >= job.duration) {
      const updated: StoreAccount = { ...account, state: "ready", ...sampleAppData(account.appCount || 24), updatedAt: new Date().toISOString() }
      records = records.map(item => item.id === account.id ? updated : item)
      job.snapshot = { ...job.snapshot, state: "complete", account: updated }
      return
    }

  }
  const handle = ({ method, path, body }: Request): Reply => {
    jobs.forEach(settle)
    const parts = path.split("/api/v1/store-accounts")[1]?.split("/").filter(Boolean).map(decodeURIComponent)
    if (!parts) return failure(404, "account_not_found", "接口不存在")
    if (!parts.length && method === "GET") return success(records)
    if (!parts.length && method === "POST") {
      const credentials = body as { appleId?: unknown; password?: unknown } | undefined
      if (typeof credentials?.appleId !== "string" || !credentials.appleId.trim() || typeof credentials.password !== "string" || !credentials.password) return failure(400, "invalid_request", "请输入账号和密码")
      const identity = credentials.appleId.trim()
      if (records.some(item => item.appleId?.toLowerCase() === identity.toLowerCase())) return failure(409, "account_exists", "这个 Apple ID 已经添加过了")
      const account: StoreAccount = { id: `demo-added-${nextId++}`, appleId: identity, monogram: identity[0].toUpperCase(), region: null, state: "pending", ...sampleAppData(0), updatedAt: null }
      records = [...records, account]
      return success(account, 201)
    }
    const [id, action, jobId] = parts, account = records.find(item => item.id === id)
    // 完整删除为幂等操作；账号、任务和上下文一并移除。
    if (parts.length === 1 && method === "DELETE" && !account) return success(null)
    if (!account) return failure(404, "account_not_found", "账号不存在，请刷新列表")
    if (parts.length === 3 && action === "refresh" && method === "GET") {
      const job = jobs.get(id)
      if (!job || job.snapshot.id !== jobId) return failure(404, "account_not_found", "拉取任务不存在")
      return success(job.snapshot)
    }
    const busy = jobs.get(id)?.snapshot.state === "running"
    if (busy) return failure(409, "account_busy", "该账号正在拉取数据，请稍后操作")
    if (parts.length === 2 && action === "refresh" && method === "POST") {
      if (account.state === "expired") return failure(409, "authentication_expired", "账号需要重新登录，原有 App 信息已保留")
      const job: Job = { started: Date.now(), duration: duration ?? 3000 + Math.random() * 5000, snapshot: { id: `sync-${nextJob++}`, accountId: id, state: "running" } }
      jobs.set(id, job)
      return success(job.snapshot, 202)
    }
    if (parts.length === 1 && method === "DELETE") {
      records = records.filter(item => item.id !== id)
      jobs.delete(id)
      return success(null)
    }
    return failure(404, "account_not_found", "接口不存在")
  }
  return { handle }
}
