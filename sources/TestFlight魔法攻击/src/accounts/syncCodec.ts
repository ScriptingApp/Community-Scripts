import { decodeAccount } from "./codec"
import type { AccountSyncJob } from "./types"

export const decodeSyncJob = (input: unknown, accountId: string): AccountSyncJob => {
  const invalid = (): never => { throw new Error("账号拉取进度格式不正确") }
  if (!input || typeof input !== "object") return invalid()
  const job = input as AccountSyncJob
  if (!job.id || typeof job.id !== "string" || job.accountId !== accountId) return invalid()
  if (!["running", "complete", "failed"].includes(job.state)) return invalid()
  if (job.message !== undefined && typeof job.message !== "string") return invalid()
  if (job.state !== "complete") return job
  const account = decodeAccount(job.account)
  if (account.id !== accountId) return invalid()
  return { ...job, account }
}
