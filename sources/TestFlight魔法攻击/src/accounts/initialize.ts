import { AbortController, fetch } from "scripting"
import type { AbortSignal } from "scripting"
import { validateRelayAddress } from "../relay/address"
import { testFlightDevice } from "./login/profile"
import type { TestFlightClient } from "../rsd/testFlightClient"

// 模块可达即可直接使用。由中转准备设备模板，不读取其他设备或要求额外配对。
export const initializeRelay = async (root: string, client: TestFlightClient, signal?: AbortSignal, transport: typeof fetch = fetch): Promise<void> => {
  if (signal?.aborted) throw new Error("请求已取消")
  const origin = validateRelayAddress(root).replace(/\/+$/, "")
  const controller = new AbortController(), abort = (): void => controller.abort()
  signal?.addEventListener("abort", abort)
  const timer = setTimeout(abort, 15000)
  try {
    const response = await transport(origin + "/api/v1/control/initialize", {
      method: "POST", signal: controller.signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Cache-Control": "no-store" },
      body: JSON.stringify({ client, device: { ...testFlightDevice, deviceName: "Scripting 中转设备" } }),
      handleRedirect: async () => null,
    })
    if (signal?.aborted) throw new Error("请求已取消")
    if (response.status === 404) throw new Error("请更新 Surge 中转模块后重试")
    const envelope = await response.json() as { data?: { initialized?: boolean; client?: TestFlightClient }; error?: { message?: string } }
    if (!response.ok) throw new Error(envelope?.error?.message || `中转初始化失败（${response.status}）`)
    if (envelope?.data?.initialized !== true) throw new Error("中转初始化响应不正确，请更新中转模块")
    if (envelope.data.client?.version !== client.version || envelope.data.client?.build !== client.build)
      throw new Error("中转未确认当前 TestFlight 版本，请更新中转模块")
  } finally { clearTimeout(timer); signal?.removeEventListener("abort", abort) }
}
