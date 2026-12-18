import { createConnection, type Socket } from "node:net"
import type { AbortSignal } from "scripting"
import type { RSDConnection } from "./connection"
import { bounded } from "./stream"

export const wrapSocket = (socket: Socket): RSDConnection => {
  const queue: Uint8Array[] = []
  let queued = 0
  let closed = false
  let failure: Error | undefined
  let wake: (() => void) | undefined
  const finish = (error?: Error) => {
    failure ??= error
    closed = true
    wake?.()
  }
  socket.on("error", finish)
  socket.on("end", () => finish())
  socket.on("close", () => finish())
  socket.on("data", (bytes: Uint8Array) => {
    if (closed) return
    if (queued + bytes.length > 256 * 1024) {
      socket.destroy(new Error("RSD_TRANSPORT_CONTROL_OVERFLOW"))
      return
    }
    queue.push(new Uint8Array(bytes))
    queued += bytes.length
    wake?.()
  })
  return {
    async read(maximum) {
      while (!queue.length && !closed) {
        if (wake) throw new Error("RSD_TRANSPORT_CONCURRENT_READ")
        await new Promise<void>(resolve => { wake = resolve })
        wake = undefined
      }
      if (!queue.length && failure) throw failure
      if (!queue.length) return null
      const first = queue[0]
      const bytes = first.subarray(0, maximum)
      if (bytes.length === first.length) queue.shift()
      else queue[0] = first.subarray(bytes.length)
      queued -= bytes.length
      return bytes
    },
    write: bytes => new Promise<void>((resolve, reject) => {
      if (closed) {
        reject(failure ?? new Error("RSD_TRANSPORT_CONNECTION_LOST"))
        return
      }
      socket.write(bytes, error => error ? reject(error) : resolve())
    }),
    close: async () => {
      finish()
      socket.destroy()
    },
  }
}

export const connectTCP = async (host: string, port: number, timeout: number, signal: AbortSignal) => {
  signal.throwIfAborted()
  const socket = createConnection({ host, port, noDelay: true })
  const stream = wrapSocket(socket)
  try {
    await bounded(new Promise<void>((resolve, reject) => {
      socket.once("connect", resolve)
      socket.once("error", reject)
      socket.once("close", () => reject(new Error("RSD_TRANSPORT_CONNECTION_LOST")))
    }), timeout, signal)
    return stream
  } catch (error) {
    await stream.close()
    throw error
  }
}
