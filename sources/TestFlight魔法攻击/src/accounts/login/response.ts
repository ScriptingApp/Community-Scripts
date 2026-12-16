export const storeRetryAfter = (raw: string): number | undefined => {
  const seconds = /^\d+$/.test(raw) ? Number(raw) : Math.ceil((Date.parse(raw) - Date.now()) / 1000)
  return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined
}

// 日志与实际校验共用同一判定，未知响应字段不进入日志。
export const storeAccountResult = (decoded: Record<string, unknown>) => {
  const account = decoded.accountInfo as Record<string, unknown> | undefined
  return {
    hasUsername: typeof account?.appleId === "string" && !!account.appleId.trim(),
    hasDSID: !!(decoded.dsPersonId ?? decoded.dsId ?? account?.dsPersonId),
    verificationRequired: String(decoded.customerMessage ?? "").includes("MZFinance.BadLogin.Configurator_message"),
    rejected: ![undefined, null, "", 0, "0", false].includes(decoded.failureType as never) || [false, 0, "0", "false"].includes(decoded["m-allowed"] as never),
  }
}

// Apple 可读错误只用于当前表单，不并入 apple-result 日志，避免记录服务端原文。
export const storeRejectionMessage = (decoded: Record<string, unknown>): string => {
  const raw = decoded.customerMessage
  const message = typeof raw === "string" ? raw.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 500) : ""
  if (message && !message.includes("MZFinance.")) return message
  const failure = String(decoded.failureType ?? "")
  const suffix = /^-?[0-9]{1,10}$/.test(failure) && !["0", "-0"].includes(failure) ? `（错误码 ${failure}）` : ""
  return `商店未完成登录${suffix}，请检查账号、安全验证或密码`
}
