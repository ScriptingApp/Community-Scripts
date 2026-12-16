// 普通 TCP 仅承载 RemotePairing；原生 AFC 上传不经过此模块。
import { Socket, createConnection } from "node:net"
import type { ByteStream } from "./stream"
type Logger = (text: string) => void;
interface Waiter {
  max: number;
  resolve: (chunk: Uint8Array | null) => void;
  reject: (error: Error) => void;
}
export const wrapSocket = (socket: Socket): ByteStream => {
  const queue: Uint8Array[] = []
  const waiters: Waiter[] = []
  let queuedBytes: number = 0
  let closed: boolean = false
  let failure: Error | null = null
  const finish = (error?: Error): void => {
    if (error && !failure)
      failure = error
    closed = true
    while (waiters.length) {
      const waiter: Waiter = waiters.shift()!
      if (failure)
        waiter.reject(failure)
      else
        waiter.resolve(null)
    }
  }
  const push = (data: Uint8Array): void => {
    if (closed || !data.length)
      return
    let chunk: Uint8Array = data
    while (chunk.length && waiters.length) {
      const waiter: Waiter = waiters.shift()!
      waiter.resolve(chunk.slice(0, waiter.max))
      chunk = chunk.subarray(Math.min(chunk.length, waiter.max))
    }
    if (!chunk.length)
      return
    if (queuedBytes + chunk.length > 4 * 1024 * 1024) {
      finish(new Error("配对连接缓冲超过 4 MiB"))
      socket.destroy()
      return
    }
    queue.push(chunk.slice())
    queuedBytes += chunk.length
  }
  socket.on("data", (data: Buffer): void => push(new Uint8Array(data)))
  socket.on("error", (error: Error): void => finish(error))
  socket.on("end", (): void => finish())
  socket.on("close", (): void => finish())
  return {
    read: (max: number): Promise<Uint8Array | null> => {
      if (!Number.isInteger(max) || max <= 0)
        return Promise.reject(new Error("read(max) 要求正整数"))
      const chunk: Uint8Array | undefined = queue.shift()
      if (!chunk && closed) return failure ? Promise.reject(failure) : Promise.resolve(null)
      if (!chunk) return new Promise((resolve: Waiter["resolve"], reject: Waiter["reject"]): void => { waiters.push({ max, resolve, reject }) })
      {
        const out: Uint8Array = chunk.slice(0, max)
        if (chunk.length > out.length)
          queue.unshift(chunk.slice(out.length))
        queuedBytes -= out.length
        return Promise.resolve(out)
      }

    },
    write: (data: Uint8Array): Promise<void> => {
      if (closed)
        return Promise.reject(failure ?? new Error("连接已关闭"))
      return new Promise((resolve: (value: void | PromiseLike<void>) => void, reject: (reason?: any) => void): void => {
        // callback 表示本次排队写完成，不宣称远端已处理协议请求。
        socket.write(data, (error?: Error | null): void => error ? reject(error) : resolve())
      })
    },
    close: async (): Promise<void> => {
      finish()
      socket.destroy()
    },
  }
}
export const connectTCP = (host: string, port: number, timeoutMs: number = 5000, log: Logger = (): void => { }): Promise<ByteStream> => {
  return new Promise((resolve: (value: ByteStream | PromiseLike<ByteStream>) => void, reject: (reason?: any) => void): void => {
    const socket: Socket = createConnection({ host, port, noDelay: true })
    let settled: boolean = false
    const started: number = Date.now()
    const endpoint: string = host.includes(":") ? `[${host}]:${port}` : `${host}:${port}`
    const timer: ReturnType<typeof setTimeout> = setTimeout((): void => {
      const error: Error & {
        code: string;
      } = Object.assign(new Error(`连接 ${endpoint} 超时`), { code: "ETIMEDOUT" })
      fail(error)
    }, timeoutMs)
    const fail = (error: Error): void => {
      if (settled)
        return
      settled = true
      clearTimeout(timer)
      log(`普通 TCP 失败 ${endpoint}，${Date.now() - started}ms，code=${String((error as Error & {
        code?: string;
      }).code ?? "UNKNOWN")}，${error.message}`)
      socket.destroy()
      reject(error)
    }
    // createConnection 的异步事件在返回后注册，使用宿主文档支持的调用形式。
    socket.once("error", fail)
    socket.once("close", (): void => {
      if (!settled)
        fail(Object.assign(new Error(`连接 ${endpoint} 在建立前关闭`), { code: "ECONNCLOSED" }))
    })
    socket.once("connect", (): void => {
      if (settled) {
        socket.destroy()
        return
      }
      settled = true
      clearTimeout(timer)
      log(`普通 TCP connected：local=${socket.localAddress ?? "?"}:${socket.localPort ?? "?"} remote=${socket.remoteAddress ?? "?"}:${socket.remotePort ?? "?"}，${Date.now() - started}ms`)
      resolve(wrapSocket(socket))
    })
    log(`普通 TCP open ${endpoint}，实现=WLOC createConnection，family=默认，noDelay=true，deadline=${timeoutMs}ms`)
  })
}
