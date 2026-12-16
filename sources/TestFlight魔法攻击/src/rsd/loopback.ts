import { createConnection } from "node:net"
import type { Socket } from "node:net"
import { REFLECTION_HOST, PAIRING_PORT_KEY, pairingPorts } from "./config"

export type LoopbackResult = {
  state: "ready" | "unavailable" | "error" | "cancelled"
  message: string
  checkedAt: number
  latencyMs?: number
}

// 建连或拒绝连接响应只表示回环地址有响应，不代表配对认证、镜像初始化或启动成功。
// 不创建 App 监听器，不写协议数据，不消费一次性 RSD 端口。
export const createLoopbackProbe = (timeoutMs = 3500) => {
  let complete!: (value: LoopbackResult) => void
  const result = new Promise<LoopbackResult>(resolve => { complete = resolve })
  const sockets = new Set<Socket>()
  const failures: string[] = []
  let ended = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const began = Date.now()
  const destroy = (socket: Socket): void => { try { socket.destroy() } catch { /* 清理不覆盖检测结果。 */ } }
  const finish = (state: LoopbackResult["state"], message: string): void => {
    if (ended) return
    ended = true
    if (timer !== undefined) clearTimeout(timer)
    for (const socket of sockets) destroy(socket)
    sockets.clear()
    complete({ state, message, checkedAt: Date.now(), ...(state === "ready" ? { latencyMs: Date.now() - began } : {}) })
  }
  const unavailable = (): void => finish("unavailable", "暂未收到回环地址响应，请检查回环连接；仍可尝试启动。")
  const exhausted = (): void => {
    if (failures.includes("ERR_PRO_REQUIRED")) return finish("error", "请确认 Scripting Pro 权限后重试。")
    const network = ["ETIMEDOUT", "ENETUNREACH", "EHOSTUNREACH", "ECONNREFUSED", "ECONNRESET", "ECONNCLOSED", "ENOTFOUND", "EAI_AGAIN"]
    if (failures.some(code => !network.includes(code))) return finish("error", "暂时无法检测，请稍后重试；仍可尝试启动。")
    unavailable()
  }
  try {
    const ports = pairingPorts(Storage.get<unknown>(PAIRING_PORT_KEY))
    let pending = ports.length
    const failed = (error: unknown): void => {
      if (ended) return
      const code = String((error as { code?: string })?.code ?? "")
      if (code === "ECONNREFUSED") return finish("ready", "回环地址有响应，配对入口拒绝连接；启动时仍需验证配对。")
      failures.push(code)
      if (--pending > 0) return
      exhausted()
    }
    timer = setTimeout(() => { failures.push("ETIMEDOUT"); exhausted() }, Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 3500)
    for (const port of ports) {
      if (ended) break
      try {
        const socket = createConnection({ host: REFLECTION_HOST, port, noDelay: true })
        sockets.add(socket)
        let settled = false
        const reject = (error: unknown): void => {
          if (settled || ended) return
          settled = true
          failed(error)
          destroy(socket)
          sockets.delete(socket)
        }
        // 保留 error 消费者，取消后迟到的原生错误也不成为未处理事件。
        socket.on("error", reject)
        socket.once("close", () => reject({ code: "ECONNCLOSED" }))
        socket.once("connect", () => {
          if (settled || ended) { destroy(socket); return }
          settled = true
          finish("ready", "回环地址有响应，启动时仍需验证配对。")
        })
      } catch (error) { failed(error) }
    }
  } catch { finish("error", "暂时无法检测，请稍后重试；仍可尝试启动。") }
  return { result, cancel: (): void => finish("cancelled", "检测已取消") }
}
