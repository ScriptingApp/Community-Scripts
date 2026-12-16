import type { AbortSignal } from "scripting"
import { concatBytes, decodeXpcMessage, encodeXpcMessage, maxXpcMessage } from "./xpcCodec"

const maxFrame = 16384
const maxWindow = 0x7fffffff
const emptyBytes = new Uint8Array()
const native = (bytes: Uint8Array) => {
  const data = Data.fromUint8Array(bytes)
  if (!data) throw new Error("IC_SOCKET_ENCODING")
  return data
}

const word = (value: number) => {
  const bytes = new Uint8Array(4)
  new DataView(bytes.buffer).setUint32(0, value)
  return bytes
}

const check: (valid: unknown, message?: string) => asserts valid = (valid, message = "IC_INVALID_FRAME") => {
  if (!valid) throw new Error(message)
}

export class RemoteXpc {
  private writes: Promise<void> = Promise.resolve()
  private connectionWindow = 65535
  private initialWindow = 65535
  private readonly windows = new Map<number, number>()
  private readonly ended = new Set<number>()
  private readonly partial = new Map<number, Uint8Array>()
  private readonly waiters = new Set<() => void>()
  private readonly pendingReads = new Set<(error: unknown) => void>()
  private error?: unknown
  private closing?: Promise<void>
  private readonly abort = () => this.fail(this.signal.reason)

  private constructor(
    private readonly socket: VPNRSDConnection,
    private readonly signal: AbortSignal,
    private readonly receive: (value: Record<string, unknown>) => void,
  ) {
    signal.addEventListener("abort", this.abort)
  }

  static async open(socket: VPNRSDConnection, signal: AbortSignal, receive: (value: Record<string, unknown>) => void) {
    const session = new RemoteXpc(socket, signal, receive)
    try {
      await session.write(native(new TextEncoder().encode("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n")))
      void session.pump().catch(error => { if (!session.closing) session.fail(error) })
      const settings = new Uint8Array(12)
      const view = new DataView(settings.buffer)
      view.setUint16(0, 3)
      view.setUint32(2, 100)
      view.setUint16(6, 4)
      view.setUint32(8, 1048576)
      await session.control(4, 0, 0, settings)
      await session.control(8, 0, 0, word(983041))
      await session.openChannel(1)
      await session.send(1, native(encodeXpcMessage(1, {})))
      await session.openChannel(3)
      await session.send(3, native(encodeXpcMessage(0x400001)))
      await session.send(1, native(encodeXpcMessage(0x201)))
      return session
    } catch (error) {
      await session.close().catch(() => {})
      throw error
    }
  }

  private active() {
    this.signal.throwIfAborted()
    if (this.error !== undefined) throw this.error
    check(!this.closing, "IC_SOCKET_CLOSED")
  }

  private notify() {
    for (const wake of this.waiters) wake()
  }

  private fail(error: unknown) {
    this.error ??= error ?? new Error("IC_SOCKET_CLOSED")
    void this.close().catch(() => {})
  }

  close() {
    if (this.closing) return this.closing
    this.signal.removeEventListener("abort", this.abort)
    this.closing = this.socket.close()
    for (const stop of this.pendingReads) stop(this.error ?? new Error("IC_SOCKET_CLOSED"))
    this.pendingReads.clear()
    this.notify()
    return this.closing
  }

  readWhileOpen<Value>(read: () => Promise<Value>) {
    this.active()
    const pending = Promise.withResolvers<Value>()
    this.pendingReads.add(pending.reject)
    void Promise.resolve().then(read).then(pending.resolve, pending.reject)
    return pending.promise.finally(() => this.pendingReads.delete(pending.reject))
  }

  async changed(timeout: number) {
    this.active()
    await new Promise<void>((resolve, reject) => {
      const wake = () => {
        clearTimeout(timer)
        this.waiters.delete(wake)
        resolve()
      }
      const timer = setTimeout(() => {
        this.waiters.delete(wake)
        reject(new Error("IC_DEVICE_TIMEOUT"))
      }, timeout)
      this.waiters.add(wake)
    })
  }

  private write(data: Data) {
    const pending = this.writes.then(() => {
      this.active()
      return this.socket.writeData(data)
    })
    this.writes = pending.catch(error => this.fail(error))
    return pending
  }

  private frame(type: number, flags: number, stream: number, data?: Data) {
    const header = new Uint8Array(9)
    const view = new DataView(header.buffer)
    const size = data?.size ?? 0
    view.setUint32(0, size * 256 + type)
    header[4] = flags
    view.setUint32(5, stream)
    const raw = native(header)
    return this.write(data ? Data.combine([raw, data]) : raw)
  }

  private control(type: number, flags: number, stream: number, bytes: Uint8Array = emptyBytes) {
    return this.frame(type, flags, stream, bytes.length ? native(bytes) : undefined)
  }

  private async openChannel(stream: number) {
    check(!this.windows.has(stream))
    this.windows.set(stream, this.initialWindow)
    await this.control(1, 4, stream)
  }

  private async send(stream: number, data: Data) {
    let sent = 0
    while (sent < data.size) {
      this.active()
      const window = this.windows.get(stream) ?? 0
      const count = Math.min(maxFrame - 9, this.connectionWindow, window, data.size - sent)
      if (count <= 0) {
        await this.changed(30_000)
        continue
      }
      this.connectionWindow -= count
      this.windows.set(stream, window - count)
      await this.frame(0, 0, stream, count === data.size ? data : data.slice(sent, sent + count))
      sent += count
    }
  }

  request(body: object) {
    return this.send(1, native(encodeXpcMessage(0x101, body)))
  }

  async openFile() {
    await this.openChannel(5)
    await this.send(5, native(encodeXpcMessage(0x100001)))
  }

  writeFile(data: Data) {
    return this.send(5, data)
  }

  finishFile() {
    this.ended.add(5)
    return this.control(0, 1, 5)
  }

  private receivedData(stream: number, bytes: Uint8Array) {
    if (stream !== 1 && stream !== 3) return
    let pending = concatBytes(this.partial.get(stream) ?? emptyBytes, bytes)
    while (pending.length) {
      const parsed = decodeXpcMessage(pending)
      if (!parsed) {
        check(pending.length < maxXpcMessage)
        break
      }
      pending = pending.subarray(parsed.consumed)
      if (parsed.value && typeof parsed.value === "object" && !Array.isArray(parsed.value))
        this.receive(parsed.value as Record<string, unknown>)
    }
    this.partial.set(stream, pending)
  }

  private async receiveFrame(type: number, flags: number, stream: number, bytes: Uint8Array) {
    const length = bytes.length
    const view = new DataView(bytes.buffer, bytes.byteOffset, length)
    if (type === 4) {
      check(stream === 0 && length % 6 === 0 && (!(flags & 1) || length === 0))
      if (flags & 1) return
      for (let offset = 0; offset < length; offset += 6) {
        const key = view.getUint16(offset)
        const value = view.getUint32(offset + 2)
        if (key !== 4) continue
        check(value <= maxWindow)
        const delta = value - this.initialWindow
        this.initialWindow = value
        for (const [id, current] of this.windows) {
          check(current + delta <= maxWindow)
          this.windows.set(id, current + delta)
        }
      }
      this.notify()
      await this.control(4, 1, 0)
    } else if (type === 8) {
      check(length === 4)
      const increment = view.getUint32(0) & maxWindow
      check(increment > 0)
      if (stream === 0) {
        this.connectionWindow += increment
        check(this.connectionWindow <= maxWindow)
      } else if (this.windows.has(stream)) {
        const window = this.windows.get(stream)! + increment
        check(window <= maxWindow)
        this.windows.set(stream, window)
      }
      this.notify()
    } else if (type === 6) {
      check(stream === 0 && length === 8)
      if (!(flags & 1)) await this.control(6, 1, 0, bytes)
    } else if (type === 0) {
      check(stream > 0)
      const padded = Boolean(flags & 8)
      check(!padded || (length > 0 && bytes[0] < length))
      this.receivedData(stream, padded ? bytes.subarray(1, length - bytes[0]) : bytes)
      this.notify()
      if (length) {
        await this.control(8, 0, 0, word(length))
        await this.control(8, 0, stream, word(length))
      }
      if (flags & 1) check(!this.partial.get(stream)?.length)
    } else if (type === 3) {
      check(length === 4 && stream > 0)
      check(this.ended.has(stream), "IC_STREAM_RESET")
    } else if (type === 7) {
      throw new Error("IC_REMOTE_CLOSED")
    }
  }

  private async pump() {
    let buffer = emptyBytes
    while (!this.closing) {
      const data = await this.socket.readData(maxFrame)
      if (this.closing) return
      const bytes = data?.toUint8Array()
      check(bytes?.length && bytes.length <= maxFrame, "IC_REMOTE_EOF")
      buffer = concatBytes(buffer, bytes)
      while (buffer.length >= 9) {
        const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)
        const length = view.getUint32(0) >>> 8
        check(length <= maxFrame)
        if (buffer.length < 9 + length) break
        await this.receiveFrame(buffer[3], buffer[4], view.getUint32(5) & maxWindow, buffer.subarray(9, 9 + length))
        buffer = buffer.subarray(9 + length)
      }
    }
  }
}
