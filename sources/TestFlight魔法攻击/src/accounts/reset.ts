import { fetch } from "scripting"
import { readRelayAddress, validateRelayAddress } from "../relay/address"
import { clearLoginIdentity } from "./login/identity"
import { runWithLoginLock } from "./login/verification"

// 先清远端账号，再清本机登录身份；保留 RSD 配对和全部配置。
export const resetLogin = (transport: typeof fetch = fetch): Promise<void> => runWithLoginLock(async () => {
  const root = validateRelayAddress(readRelayAddress()).replace(/\/+$/, "")
  const response = await transport(root + "/api/v1/control/reset", {
    method: "POST", timeout: 15, handleRedirect: async () => null,
    headers: { "Content-Type": "application/json", "Accept": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify({ confirm: true }),
  })
  const envelope = await response.json() as { data?: { reset?: boolean }; error?: { message?: string } }
  if (!response.ok || envelope?.data?.reset !== true) throw new Error(envelope?.error?.message || "中转重置未完成，本地数据已保留")
  clearLoginIdentity()
})
