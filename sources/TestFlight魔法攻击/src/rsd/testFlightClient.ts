import { bounded, closeQuietly } from "./lifecycle"

export type TestFlightClient = { version: string; build?: string }
export const TESTFLIGHT_CLIENT_KEY = "tf.client.protocol"
export const DEFAULT_TESTFLIGHT_VERSION = "4.4.1"
const bundleId = "com.apple.TestFlight"
let observed: TestFlightClient | null = null
export const observedTestFlightClient = (): TestFlightClient | null => observed
let observation: Promise<TestFlightClient> | undefined
// 一次脚本运行只观测一次；并发调用共用同一个任务，失败也不偷偷重查。
export const observeTestFlightClientOnce = (query: () => Promise<TestFlightClient>): Promise<TestFlightClient> =>
  observation ??= Promise.resolve().then(query).catch(() => {
    const client = { version: DEFAULT_TESTFLIGHT_VERSION }
    if (!Storage.set(TESTFLIGHT_CLIENT_KEY, client)) throw new Error("无法保存 TestFlight 默认版本")
    observed = client
    console.log("未获取到 TestFlight 版本，使用默认 4.4.1")
    return client
  })
const dictionary = (value: DeviceServices.PlistValue | null): { [key: string]: DeviceServices.PlistValue } => {
  if (!value || typeof value !== "object" || Array.isArray(value) || value instanceof Date || value instanceof Uint8Array)
    throw new Error("TestFlight 安装信息响应无效")
  return value
}
// 只读 Lookup；不扫描其他应用、不读取容器、不依赖开发者镜像。
export const queryTestFlightClient = async (tunnel: VPNRSDTunnel, stop: () => boolean): Promise<TestFlightClient> => {
  observed = null
  const session = await bounded(DeviceServices.openRSDSession(tunnel), stop, closeQuietly)
  try {
    const service = await bounded(session.openService({ serviceName: "com.apple.mobile.installation_proxy.shim.remote", timeout: 10000 }), stop, closeQuietly)
    try {
      await bounded(service.connection.writePlist({ Command: "Lookup", ClientOptions: {
        ApplicationType: "Any", BundleIDs: [bundleId], ReturnAttributes: ["CFBundleIdentifier", "CFBundleShortVersionString", "CFBundleVersion"],
      } }), stop)
      const reply = dictionary(await bounded(service.connection.readPlist({ timeout: 10000 }), stop))
      if (reply.Error) throw new Error("读取 TestFlight 安装信息失败")
      const installed = dictionary(reply.LookupResult)[bundleId]
      if (!installed) throw new Error("设备尚未安装 TestFlight")
      const app = dictionary(installed), version = app.CFBundleShortVersionString, build = app.CFBundleVersion
      if (app.CFBundleIdentifier !== bundleId || typeof version !== "string" || !/^\d+\.\d+\.\d+$/.test(version) ||
          (build !== undefined && (typeof build !== "string" || !/^\d+(?:\.\d+)*$/.test(build))))
        throw new Error("设备未返回有效的 TestFlight 版本或构建号")
      if (stop()) throw new Error("操作已取消")
      const client = { version, ...(build === undefined ? {} : { build }) }
      if (!Storage.set(TESTFLIGHT_CLIENT_KEY, client)) throw new Error("无法保存 TestFlight 版本")
      observed = client
      return client
    } finally { await closeQuietly(service) }
  } finally { await closeQuietly(session) }
}
