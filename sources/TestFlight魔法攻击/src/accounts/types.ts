import type { AbortSignal } from "scripting"
export type AccountState = "ready" | "pending" | "expired"
export type AppExpirationState = "unexpired" | "expired" | "unknown"
export type AccountAppCounts = Record<AppExpirationState, number>
export type AccountApp = { id: string; name: string | null; version: string | null; expirationState?: AppExpirationState }
export type StoreAccount = {
  id: string
  dsId?: string
  accountId?: string
  appleId: string | null
  monogram: string
  region: { code: string; name: string } | null
  state: AccountState
  appCount: number
  appCounts?: AccountAppCounts
  updatedAt: string | null
  apps: AccountApp[]
}
export type AccountCredentials = {
  appleId: string; password: string; verificationCode?: string
  // 用户已收到验证码：直接进入补码，不再发送一次无验证码的登录请求。
  continueVerification?: boolean
}
// 中转只报告任务状态，不提供完成比例或预计时间。
export type AccountSyncStatus = {
  state: "running" | "complete" | "failed"
  message?: string
}
export type AccountSyncJob = AccountSyncStatus & { id: string; accountId: string; account?: StoreAccount }
export type AccountRequest = { signal?: AbortSignal; onProgress?: (progress: AccountSyncStatus) => void }
// UI 不关心传输方式，模拟和 HTTP 共用同一接口。
export type AccountClient = {
  list: (request?: AccountRequest) => Promise<StoreAccount[]>
  add: (credentials: AccountCredentials, request?: AccountRequest) => Promise<StoreAccount>
  refresh: (id: string, request?: AccountRequest) => Promise<StoreAccount>
  remove: (id: string, request?: AccountRequest) => Promise<void>
}
export type AccountOperation = "refreshing" | "deleting"
