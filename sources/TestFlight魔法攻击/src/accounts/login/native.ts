import type { AbortSignal } from "scripting"
import type { LoginOperation, LoginRuntime, StoreTransport, StoreResponse, LoginMaterials } from "./types"
import { encodeLoginPlist } from "./plist"
import { storeEndpoint as endpoint, storeHeaders as publicHeaders, testFlightDevice } from "./profile"
import { logStoreLogin } from "./log"
import { storeRetryAfter, storeAccountResult, storeRejectionMessage } from "./response"

const checkCancelled = (signal?: AbortSignal): void => { if (signal?.aborted) throw new Error("登录已取消") }
const requireResponse = (response: StoreResponse): void => {
  if (response.status === 429) {
    const retryAfter = storeRetryAfter(response.header("retry-after") ?? "")
    throw Object.assign(new Error("商店暂时限制登录，请稍后重试"), { code: "rate_limited", retryAfter, retryAt: Date.now() + (retryAfter ?? 0) * 1000 })
  }
  if (response.status !== 200) throw new Error(`商店登录请求失败（${response.status}）`)
}
const text = (value: unknown): value is string => typeof value === "string" && value.length > 0
const dsid = (value: unknown): string => {
  if (typeof value === "number" && !Number.isSafeInteger(value)) throw new Error("登录响应的账号编号精度不正确")
  const result = String(value ?? "")
  if (!/^[1-9][0-9]*$/.test(result) || BigInt(result) > 18446744073709551615n) throw new Error("登录响应缺少账号编号")
  return result
}
const validateAccountResponse = (result: ReturnType<typeof storeAccountResult>, submittedCode: boolean, decoded: Record<string, unknown>): void => {
  if (result.verificationRequired) {
    if (submittedCode) throw new Error("商店未接受本次验证码，请检查是否仍有效")
    throw Object.assign(new Error("请输入 Apple 发来的六位验证码"), { code: "verification_required" })
  }
  if (result.rejected)
    // /native 的 -5000 同时用于错误凭据与已发送验证码，不能据此自动进入验证。
    throw Object.assign(new Error(storeRejectionMessage(decoded)), { code: "login_rejected",
      canContinueVerification: !submittedCode && String(decoded.failureType) === "-5000" })
}
const resultMaterials = (response: StoreResponse, decoded: Record<string, unknown>, runtime: LoginRuntime, amd: NonNullable<Awaited<ReturnType<LoginRuntime["headers"]>>>): Omit<LoginMaterials, "kbSync"> => {
  const cookies: Record<string, string> = {}
  for (const cookie of response.cookies) {
    if (cookie.domain !== ".apple.com" || cookie.path !== "/") continue
    if (cookie.expiresDate && cookie.expiresDate.getTime() <= Date.now()) continue
    cookies[cookie.name] = cookie.value
  }
  const accountInfo = decoded.accountInfo as Record<string, unknown> | undefined
  const appleId = accountInfo?.appleId
  if (!text(appleId) || !appleId.trim()) throw new Error("商店未返回有效用户名，尚未确认登录成功")
  const identity = dsid(decoded.dsPersonId ?? decoded.dsId ?? accountInfo?.dsPersonId ?? response.header("x-dsid") ?? cookies["X-Dsid"])
  const storefront = response.header("x-set-apple-store-front") ?? response.header("x-apple-request-store-front")
  if (!storefront || !/^\d+-\S+$/.test(storefront)) throw new Error("商店未返回完整的地区标识")
  if (!Object.keys(cookies).length || !Object.keys(cookies).some(name => /^mz_at_ssl-/i.test(name))) throw new Error("商店未返回有效登录 Cookie")
  return { appleId: appleId.trim(), guid: runtime.guid, device: testFlightDevice, ck: { dsId: identity, storeFrontIdentifier: storefront, storeCookies: cookies },
    amd: { machine: amd["X-Apple-AMD-M"], oneTimePassword: amd["X-Apple-AMD"] } }
}
// 只有此入口处理密码；refresh 完全不调用它。最多一次 SP 验证，禁止无限重试。
export const createStoreLogin = (createRuntime: (signal?: AbortSignal) => Promise<LoginRuntime>, transport: StoreTransport): LoginOperation => {
  let running = false
  return async (credentials, signal) => {
    if (running) throw new Error("账号正在登录，请稍候")
    checkCancelled(signal)
    if (!credentials.appleId.trim() || !credentials.password) throw new Error("请输入账号和密码")
    const code = credentials.verificationCode?.trim() ?? ""
    if (code && !/^[0-9]{6}$/.test(code)) throw new Error("请输入六位数字验证码")
    running = true
    const startedAt = Date.now()
    logStoreLogin("login-start", { hasCode: !!code })
    let runtime: LoginRuntime | undefined
    try {
      runtime = await createRuntime(signal)
      const body = encodeLoginPlist({ createSession: true, credentialSource: 2, guid: runtime.guid,
        isSilentAuthentication: false, password: credentials.password + code, rmp: "0", appleId: credentials.appleId.trim(),
        passwordSettings: { free: "always", paid: "always" } })
      let amd = await runtime.headers()
      checkCancelled(signal)
      let response = await transport(endpoint, { ...publicHeaders, ...amd, "X-Apple-ActionSignature": await runtime.sign(body) }, body, signal)
      requireResponse(response)
      if (response.header("x-apple-amd-action") === "SP") {
        logStoreLogin("sp-start")
        const challenge = response.header("x-apple-amd-data")
        if (!challenge) throw new Error("商店设备验证缺少挑战参数")
        checkCancelled(signal)
        const started = await runtime.start(challenge)
        const finish = await transport("https://auth.itunes.apple.com/auth/v1/otp/1.5/finish", publicHeaders,
          encodeLoginPlist({ clientData: started.cpimBase64, guid: runtime.guid }), signal)
        requireResponse(finish)
        if (!finish.body) throw new Error("商店设备验证返回空响应，尚未完成验证，请稍后重试")
        const reply = await runtime.decode(finish.body)
        if (!text(reply.settingInfo) || !text(reply.transportKey)) throw new Error("商店设备验证响应不完整")
        await runtime.finish({ session: started.session, settingInfoBase64: reply.settingInfo, transportKeyBase64: reply.transportKey })
        logStoreLogin("sp-complete")
        amd = await runtime.headers()
        if (!amd) throw new Error("商店设备验证未完成")
        checkCancelled(signal)
        response = await transport(endpoint, { ...publicHeaders, ...amd, "X-Apple-ActionSignature": await runtime.sign(body) }, body, signal)
        requireResponse(response)
      }
      checkCancelled(signal)
      if (response.header("x-apple-amd-action")) throw new Error("商店要求额外设备验证，请稍后再试")
      if (!response.body) throw new Error("商店返回空的登录响应（HTTP 200），尚未完成账号验证，请稍后重试")
      // 首次设备可能先收到验证码或登录拒绝，必须解析 Apple 结果后再校验成功材料。
      const decoded = await runtime.decode(response.body)
      const result = storeAccountResult(decoded)
      logStoreLogin("apple-result", result)
      validateAccountResponse(result, !!code, decoded)
      if (!amd) throw new Error("商店登录缺少设备凭据")
      const materials = resultMaterials(response, decoded, runtime, amd)
      // DSID 只有确认 Apple 用户名后才可信；绑定本次 GUID 生成，随上下文交给 Surge 长期复用。
      const kbSync = await runtime.kbSync(materials.ck.dsId)
      checkCancelled(signal)
      if (!kbSync || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(kbSync))
        throw new Error("下载凭据生成失败，请重新登录")
      logStoreLogin("keybag-ready")
      logStoreLogin("login-success", { elapsedMs: Date.now() - startedAt })
      return { ...materials, kbSync }
    } catch (error) {
      const failureCode = error && typeof error === "object" && "code" in error ? error.code : undefined
      const reason = failureCode === "rate_limited" || failureCode === "verification_required" || failureCode === "login_rejected" ? failureCode : signal?.aborted ? "cancelled" : "other"
      logStoreLogin("login-failed", { reason, elapsedMs: Date.now() - startedAt })
      throw error
    } finally { runtime?.close(); running = false }
  }
}
