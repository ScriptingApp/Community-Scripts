import { Script } from "scripting"
import type { AbortSignal } from "scripting"
import { queryTestFlightClient, observeTestFlightClientOnce, type TestFlightClient } from "../rsd/testFlightClient"
import { readRelayAddress } from "../relay/address"
import { initializeRelay } from "./initialize"

// 启动查询并持久化；后续操作仅等待/复用该任务，不因页面、登录或刷新重新查询。
export const readTestFlightClient = async (signal?: AbortSignal): Promise<TestFlightClient> => {
  if (signal?.aborted) throw new Error("请求已取消")
  const client = await observeTestFlightClientOnce(async () => {
    const granted = await Script.requestAccess(["localDevVPN"])
    if (!granted.includes("localDevVPN")) throw new Error("读取 TestFlight 版本需要本地设备访问权限")
    const { withTunnel } = await import("../rsd/device")
    return withTunnel(() => {}, () => false, tunnel => queryTestFlightClient(tunnel, () => false))
  })
  if (signal?.aborted) throw new Error("请求已取消")
  return client
}

export const startRelayClient = async (): Promise<void> => {
  const client = await readTestFlightClient()
  await initializeRelay(readRelayAddress(), client)
  console.log(`TestFlight ${client.version}${client.build ? " (" + client.build + ")" : ""}，启动版本已保存并同步`)
}
