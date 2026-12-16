import type { LoginOperation, VerificationFeedback } from "./types"
import type { AbortSignal } from "scripting"
import { logStoreLogin } from "./log"

type RequestCode = (signal?: AbortSignal, feedback?: VerificationFeedback) => Promise<string | null>
const waitForCode = (requestCode: RequestCode, signal?: AbortSignal, feedback?: VerificationFeedback): Promise<string | null> => {
  if (signal?.aborted) return Promise.reject(new Error("登录验证已取消"))
  return new Promise((resolve, reject) => {
    const aborted = (): void => { signal?.removeEventListener("abort", aborted); reject(new Error("登录验证已取消")) }
    signal?.addEventListener("abort", aborted)
    const complete = (): void => { signal?.removeEventListener("abort", aborted) }
    void Promise.resolve().then(() => signal?.aborted ? null : requestCode(signal, feedback)).then(
      value => { complete(); resolve(value) },
      error => { complete(); reject(error) },
    )
  })
}
const verifyLogin = (login: LoginOperation, requestCode: RequestCode): LoginOperation => async (credentials, signal) => {
  let request = requestCode
  if (!credentials.continueVerification) {
    try { return await login(credentials, signal) }
    catch (error) {
      if (!error || typeof error !== "object" || !("code" in error) || credentials.verificationCode) throw error
      if (error.code !== "verification_required") throw error
      logStoreLogin("verification-awaiting", { reason: "verification_required" })
    }
  }
  let feedback: VerificationFeedback | undefined
  // 每次重试都先等待一次明确的用户提交；没有定时重发或重新请求验证码。
  while (true) {
    if (signal?.aborted) throw new Error("登录已取消")
    const code = await waitForCode(request, signal, feedback)
    if (code === null || signal?.aborted) { logStoreLogin("verification-cancelled"); throw new Error("登录验证已取消") }
    if (!/^[0-9]{6}$/.test(code.trim())) throw new Error("请输入六位数字验证码")
    logStoreLogin("verification-submitted")
    try { return await login({ ...credentials, verificationCode: code.trim() }, signal) }
    catch (error) {
      if (!error || typeof error !== "object" || !("code" in error) || error.code !== "rate_limited") throw error
      const retryAfter = "retryAfter" in error && typeof error.retryAfter === "number" ? error.retryAfter : 0
      feedback = { message: "商店暂时限制验证。本次登录已保留，不会重新发送验证码。", retryAt: Date.now() + retryAfter * 1000 }
      request = requestCode
      logStoreLogin("verification-awaiting", { reason: "rate_limited" })
    }
  }
}
let active = false
// 登录、等待填码和用户重置互斥，共用一套设备身份。
export const runWithLoginLock = async <T,>(operation: () => Promise<T>): Promise<T> => {
  if (active) throw new Error("账号正在登录、等待验证或重置，请稍候")
  active = true
  try { return await operation() }
  finally { active = false }
}
export const withStoreVerification = (login: LoginOperation, requestCode: RequestCode): LoginOperation => {
  const verify = verifyLogin(login, requestCode)
  return (credentials, signal) => runWithLoginLock(() => verify(credentials, signal))
}
export const requestStoreVerification = (signal?: AbortSignal): Promise<string | null> => new Promise((resolve, reject) => {
  Thread.runInMain(() => {
    if (signal?.aborted) { resolve(null); return }
    void Dialog.prompt({ title: "Apple ID 验证", message: "请输入 Apple 发来的六位验证码", placeholder: "六位验证码", keyboardType: "numberPad", confirmLabel: "继续登录", cancelLabel: "取消" }).then(resolve, reject)
  })
})
