import type { PreparationReport } from "./developerImage/progress"
import { ensureAppService } from "./developerServices"
import { bounded, closeQuietly, closeWithoutWaiting } from "./lifecycle"
import { Http2Client, Setting } from "./core/http2"
import { encodeXpcMessage, decodeXpcMessage, XpcUInt64, type XpcValue } from "./core/xpc"
import { queryTestFlightClient, observeTestFlightClientOnce } from "./testFlightClient"
import { initializeRelay } from "../accounts/initialize"

const appendResponse = (buffer: Uint8Array, chunk: Uint8Array): Uint8Array => {
  if (buffer.length + chunk.length > 1048576) throw new Error("响应超限")
  const next: Uint8Array = new Uint8Array(buffer.length + chunk.length)
  next.set(buffer)
  next.set(chunk, buffer.length)
  return next
}

export const launchTestFlight = async (tunnel: VPNRSDTunnel, port: number, serverRoot: string, shouldStop: () => boolean, waitForCleanup: boolean = true): Promise<void> => {
  if (shouldStop()) throw new Error("操作已取消")
  const connection: VPNRSDConnection = await bounded(tunnel.connect({ port }), shouldStop, closeQuietly)
  let closing: Promise<void> | null = null
  let exchangeEnded = false
  const cancelled = (): boolean => exchangeEnded || shouldStop()
  const close: () => Promise<void> = (): Promise<void> => closing ??= connection.close()
  const exchange = async (): Promise<void> => {
    const client: Http2Client = await Http2Client.create(connection, cancelled)
    await client.sendSettings([[Setting.MaxConcurrentStreams, 100], [Setting.InitialWindowSize, 1048576]])
    await client.sendWindowUpdate(983041, 0)
    await client.openStream(1)
    await client.sendData(encodeXpcMessage(1, 1, {}), 1)
    await client.openStream(3)
    await client.sendData(encodeXpcMessage(0x400001, 1), 3)
    await client.sendData(encodeXpcMessage(0x201, 1), 1)
    const uuid: () => string = (): string => crypto.randomUUID()
    const request: XpcValue = {
      "CoreDevice.CoreDeviceDDIProtocolVersion": 0,
      "CoreDevice.action": {},
      "CoreDevice.coreDeviceVersion": {
        components: [new XpcUInt64(629n), new XpcUInt64(3n), new XpcUInt64(0n), new XpcUInt64(0n), new XpcUInt64(0n)],
        originalComponentsCount: 2, stringValue: "629.3",
      },
      "CoreDevice.deviceIdentifier": uuid(),
      "CoreDevice.featureIdentifier": "com.apple.coredevice.feature.launchapplication",
      "CoreDevice.invocationIdentifier": uuid(),
      "CoreDevice.input": {
        applicationSpecifier: { bundleIdentifier: { _0: "com.apple.TestFlight" } },
        options: {
          arguments: ["-ServerRoot", serverRoot],
          environmentVariables: {}, standardIOUsesPseudoterminals: true,
          startStopped: false, terminateExisting: true, user: { shortName: "mobile" },
          platformSpecificOptions: new TextEncoder().encode('<?xml version="1.0"?><plist version="1.0"><dict/></plist>'),
        },
        standardIOIdentifiers: {},
      },
    }
    console.log("提交 TestFlight -ServerRoot 启动请求")
    if (shouldStop()) throw new Error("操作已取消")
    await client.sendData(encodeXpcMessage(0x10101, 1, request), 1)
    let buffer: Uint8Array = new Uint8Array(0)
    let messages = 0
    for (;;) {
      if (cancelled()) throw new Error("操作已取消")
      if (++messages % 32 === 0) await new Promise<void>(resolve => setTimeout(resolve, 0))
      if (cancelled()) throw new Error("操作已取消")
      const decoded: ReturnType<typeof decodeXpcMessage> = buffer.length ? decodeXpcMessage(buffer) : null
      if (!decoded) {
        const chunk: Uint8Array = await client.readData(3)
        buffer = appendResponse(buffer, chunk)
        continue
      }
      buffer = buffer.slice(decoded.consumed)
      const body: unknown = decoded.message.body
      if (!body || typeof body !== "object") continue
      if ("CoreDevice.error" in body) throw new Error(JSON.stringify(body))
      if (!("CoreDevice.output" in body)) continue
      return
    }
  }
  try { await bounded(exchange(), shouldStop) }
  finally {
    exchangeEnded = true
    if (waitForCleanup) await closeQuietly({ close })
    else closeWithoutWaiting({ close })
  }
}

// 页面和快捷指令都先解析同一个服务，再打开对应连接。
export const launchThroughTunnel = async (tunnel: VPNRSDTunnel, serverRoot: string, shouldStop: () => boolean, waitForCleanup = true, log: (message: string) => void = message => console.log(message), report: PreparationReport = () => {}): Promise<void> => {
  const client = await observeTestFlightClientOnce(() => queryTestFlightClient(tunnel, shouldStop))
  if (shouldStop()) throw new Error("操作已取消")
  await initializeRelay(serverRoot, client)
  log(`TestFlight ${client.version}${client.build ? " (" + client.build + ")" : ""}，中转协议已同步`)
  const service = await ensureAppService(tunnel, log, shouldStop, report)
  if (shouldStop()) throw new Error("操作已取消")
  await launchTestFlight(tunnel, service.port, serverRoot, shouldStop, waitForCleanup)
}
