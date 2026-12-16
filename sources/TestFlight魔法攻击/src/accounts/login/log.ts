type LoginLog = {
  elapsedMs?: number
  status?: number
  bytes?: number
  cookieCount?: number
  retryAfter?: number
  hasUsername?: boolean
  hasDSID?: boolean
  hasAMD?: boolean
  hasCode?: boolean
  rejected?: boolean
  verificationRequired?: boolean
  reason?: "rate_limited" | "verification_required" | "login_rejected" | "cancelled" | "other"
  request?: "native" | "finish"
  appleError?: "mzauth|global|all"
}

// 仅写阶段和固定元数据；不接收正文、账号、GUID、Cookie、AMD 或签名。
export const logStoreLogin = (stage: string, details: LoginLog = {}): void => {
  try { console.log("[StoreLogin] " + JSON.stringify({ at: new Date().toISOString(), stage, ...details })) }
  catch { /* 日志通道不可用不能影响登录锁、网络或资源释放。 */ }
}
