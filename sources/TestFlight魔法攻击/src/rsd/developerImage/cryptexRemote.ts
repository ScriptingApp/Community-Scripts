import { Http2Client, Setting } from "../core/http2"
import { concat } from "../core/bytes"
import { decodeXpcMessage, encodeXpcMessage, XpcFileTransfer, type XpcValue } from "../core/xpc"
import { bounded, closeQuietly } from "../lifecycle"
import type { PreparationReport } from "./progress"

export const CRYPTEX_SERVICE = "com.apple.security.cryptexd.remote"
type Arguments = { [key: string]: XpcValue }
type Transfer = { name: string; bytes: Uint8Array }
export const cryptexDictionary = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value) || value instanceof Uint8Array) throw new Error("Cryptex 服务响应格式无效")
  return value as Record<string, unknown>
}
const unwrap = (routine: string, value: unknown): unknown => {
  const response = cryptexDictionary(value)
  // 只记录错误域和数值，不把设备返回的整份参数/标识写进日志。
  if (response.cferr != null) {
    const error = cryptexDictionary(response.cferr)
    const domain = typeof error.cferr_domain === "string" ? error.cferr_domain.slice(0, 80) : "unknown"
    const code = typeof error.cferr_code === "number" || typeof error.cferr_code === "bigint" ? String(error.cferr_code) : "unknown"
    throw new Error(`Cryptex ${routine} 失败（${domain} / ${code}）`)
  }
  if (response.error !== undefined && response.error !== 0 && response.error !== 0n) throw new Error(`Cryptex ${routine} 失败（设备错误 ${typeof response.error === "number" || typeof response.error === "bigint" ? response.error : "unknown"}）`)
  if (response.error === undefined && !("argv" in response)) throw new Error(`Cryptex ${routine} 响应缺少结果`)
  return response.argv
}

// 每个 routine 使用独立连接；install 的请求与五份文件始终共用同一连接。
const exchange = async (tunnel: VPNRSDTunnel, stop: () => boolean, use: (client: Http2Client, read: () => Promise<unknown>, cancelled: () => boolean) => Promise<unknown>): Promise<unknown> => {
  if (stop()) throw new Error("操作已取消")
  const service = await bounded(tunnel.resolveService({ serviceName: CRYPTEX_SERVICE, timeout: 10000 }), stop)
  const raw = await bounded(tunnel.connect({ port: service.port, timeout: 10000 }), stop, closeQuietly)
  let ended = false
  const cancelled = (): boolean => ended || stop()
  try {
    const client = await bounded(Http2Client.create(raw, cancelled), cancelled)
    await bounded((async () => {
      await client.sendSettings([[Setting.MaxConcurrentStreams, 100], [Setting.InitialWindowSize, 1048576]])
      await client.sendWindowUpdate(1048576 - 65535, 0)
      await client.openStream(1)
      await client.sendDataControlled(encodeXpcMessage(1, 0, {}), 1)
      await client.openStream(3)
      // 先开 reply 流再发 root 终结握手，顺序遵循 RemoteXPC 上游实现。
      await client.sendDataControlled(encodeXpcMessage(0x201, 0), 1)
      await client.sendDataControlled(encodeXpcMessage(0x400001, 0), 3)
      await client.waitForSettings()
    })(), cancelled)
    let buffer: Uint8Array = new Uint8Array(0)
    const read = async (): Promise<unknown> => {
      for (let messages = 0;; messages++) {
        if (cancelled()) throw new Error("操作已取消")
        if (messages % 32 === 31) await new Promise<void>(resolve => setTimeout(resolve, 0))
        const decoded = buffer.length ? decodeXpcMessage(buffer) : null
        if (decoded) {
          buffer = buffer.slice(decoded.consumed)
          if (decoded.message.body === undefined || decoded.message.body === null) continue
          if (typeof decoded.message.body === "object" && !Array.isArray(decoded.message.body) && Object.keys(decoded.message.body).length === 0) continue
          return decoded.message.body
        }
        const chunk = await client.readData(3)
        if (buffer.length + chunk.length > 1048576) throw new Error("Cryptex 响应超限")
        buffer = concat(buffer, chunk)
      }
    }
    return await use(client, read, cancelled)
  } finally { ended = true; await closeQuietly(raw) }
}

export const cryptexRequest = async (tunnel: VPNRSDTunnel, routine: string, argv: Arguments, stop: () => boolean): Promise<unknown> => exchange(tunnel, stop, async (client, read, cancelled) => {
  await bounded(client.sendDataControlled(encodeXpcMessage(0x10101, 1, { routine, argv }), 1), cancelled)
  return unwrap(routine, await bounded(read(), cancelled))
})

export const cryptexInstall = async (tunnel: VPNRSDTunnel, properties: Arguments, transfers: Transfer[], stop: () => boolean, report: PreparationReport): Promise<void> => {
  await exchange(tunnel, stop, async (client, read, cancelled) => {
    const argv = { ...properties }
    transfers.forEach((transfer, index) => { argv[transfer.name] = new XpcFileTransfer(index + 1, transfer.bytes.length) })
    await bounded(client.sendDataControlled(encodeXpcMessage(0x10101, 1, { routine: "install", argv }), 1), cancelled)
    const total = transfers.reduce((sum, transfer) => sum + transfer.bytes.length, 0)
    let completed = 0, lastReport = 0
    report({ stage: "upload", completed, total })
    for (let index = 0; index < transfers.length; index++) {
      const transfer = transfers[index], stream = 5 + index * 2
      await bounded((async () => {
        await client.openStream(stream)
        await client.sendDataControlled(encodeXpcMessage(0x100001, index + 1), stream)
        await client.sendDataControlled(transfer.bytes, stream, bytes => {
          if (Date.now() - lastReport < 100 && bytes !== transfer.bytes.length) return
          lastReport = Date.now()
          report({ stage: "upload", completed: completed + bytes, total, item: transfer.name })
        })
        await client.finishStream(stream)
      })(), cancelled, undefined, 120000)
      completed += transfer.bytes.length
    }
    report({ stage: "mount" })
    unwrap("install", await bounded(read(), cancelled, undefined, 60000))
  })
}
