import type { AbortSignal } from "scripting"
import type { RSDConnection } from "../../transport/connection"
import { concatBytes, decodeXpcMessage, encodeXpcMessage, maxXpcMessage } from "./xpcCodec"

const maxFrame = 16384
const frameHeaderSize = 9
const maxPayload = maxFrame - frameHeaderSize
const fileBatchFrames = 128
const maxWindow = 0x7fffffff
const emptyBytes = new Uint8Array()

type FileWriteHooks = {
  beforeWrite?: () => Promise<void>
  isPaused?: () => boolean
  onDelivered?: (bytes: number) => void
  commit?: () => void
  confirm?: boolean
}

const encodeFrame = (frame: Uint8Array, offset: number, type: number, flags: number, stream: number, data: Uint8Array) => {
  const header = new DataView(frame.buffer, frame.byteOffset + offset, frameHeaderSize)
  header.setUint32(0, data.length * 256 + type)
  header.setUint8(4, flags)
  header.setUint32(5, stream)
  frame.set(data, offset + frameHeaderSize)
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
  private readonly filePayload: number
  private transferring = false
  private error?: unknown
  private closing?: Promise<void>
  private readonly abort = () => this.fail(this.signal.reason)

  private constructor(
    private readonly socket: RSDConnection,
    private readonly signal: AbortSignal,
    private readonly receive: (value: Record<string, unknown>) => void,
  ) {
    const preferredWriteSize = socket.preferredWriteSize
    this.filePayload = typeof preferredWriteSize === "number" && Number.isSafeInteger(preferredWriteSize) &&
      preferredWriteSize > frameHeaderSize ? Math.min(maxPayload, preferredWriteSize - frameHeaderSize) : maxPayload
    signal.addEventListener("abort", this.abort)
  }

  static async open(socket: RSDConnection, signal: AbortSignal, receive: (value: Record<string, unknown>) => void) {
    const session = new RemoteXpc(socket, signal, receive)
    try {
      await session.write(new TextEncoder().encode("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n"))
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
      await session.send(1, encodeXpcMessage(1, {}))
      await session.openChannel(3)
      await session.send(3, encodeXpcMessage(0x400001))
      await session.send(1, encodeXpcMessage(0x201))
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

  private queueWrite<Result>(write: () => Promise<Result>) {
    const pending = this.writes.then(() => {
      this.active()
      return write()
    })
    this.writes = pending.then(() => {}, error => this.fail(error))
    return pending
  }

  private write(data: Uint8Array) {
    const buffered = this.transferring
    return this.queueWrite(() => this.socket.write(data, buffered ? { buffered: true } : undefined))
  }

  private control(type: number, flags: number, stream: number, bytes: Uint8Array = emptyBytes) {
    const frame = new Uint8Array(frameHeaderSize + bytes.length)
    encodeFrame(frame, 0, type, flags, stream, bytes)
    return this.write(frame)
  }

  private async openChannel(stream: number) {
    check(!this.windows.has(stream))
    this.windows.set(stream, this.initialWindow)
    await this.control(1, 4, stream)
  }

  private async send(stream: number, data: Uint8Array, file?: FileWriteHooks) {
    const payloadSize = file ? this.filePayload : maxPayload
    const capacity = maxPayload * (file ? fileBatchFrames : 1)
    const available = () => Math.min(this.connectionWindow, this.windows.get(stream) ?? 0)
    let sent = 0
    while (sent < data.length) {
      if (available() <= 0) {
        await this.changed(30_000)
        continue
      }
      const precedingWrites = this.writes
      if (file?.beforeWrite) {
        await precedingWrites
        await this.readWhileOpen(file.beforeWrite)
      }
      if (this.writes !== precedingWrites) continue
      sent += await this.queueWrite(async () => {
        if (file?.beforeWrite && file.isPaused?.()) return 0
        const length = Math.min(capacity, available(), data.length - sent)
        if (length <= 0) return 0
        const frames = new Uint8Array(length + frameHeaderSize * Math.ceil(length / payloadSize))
        for (let start = sent, offset = 0; start < sent + length;) {
          const payload = data.subarray(start, Math.min(start + payloadSize, sent + length))
          encodeFrame(frames, offset, 0, 0, stream, payload)
          start += payload.length
          offset += frameHeaderSize + payload.length
        }
        const end = sent + length
        const commit = end === data.length ? file?.commit : undefined
        const onDelivered = file?.onDelivered && (() => file.onDelivered?.(end))
        const buffered = !!file && this.transferring && !commit && !file.confirm
        commit?.()
        this.connectionWindow -= length
        this.windows.set(stream, this.windows.get(stream)! - length)
        const options = buffered ? { batch: true, buffered: true, onDelivered } as const
          : file ? { batch: true, buffered: false } as const : undefined
        await this.socket.write(frames, options)
        if (!buffered) onDelivered?.()
        return length
      })
    }
  }

  request(body: object) {
    return this.send(1, encodeXpcMessage(0x101, body))
  }

  async openFile() {
    await this.openChannel(5)
    await this.send(5, encodeXpcMessage(0x100001))
    this.transferring = this.socket.bufferedWrite === true
  }

  writeFile(bytes: Uint8Array, hooks: FileWriteHooks) {
    return this.send(5, bytes, hooks)
  }

  finishFile() {
    this.transferring = false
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
    switch (type) {
      case 4: {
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
        return
      }
      case 8: {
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
        return
      }
      case 6:
        check(stream === 0 && length === 8)
        if (!(flags & 1)) await this.control(6, 1, 0, bytes)
        return
      case 0: {
        check(stream > 0)
        const padded = Boolean(flags & 8)
        check(!padded || (length > 0 && bytes[0] < length))
        this.receivedData(stream, padded ? bytes.subarray(1, length - bytes[0]) : bytes)
        this.notify()
        if (length) {
          const update = word(length)
          const updateFrameSize = frameHeaderSize + update.length
          const frames = new Uint8Array(2 * updateFrameSize)
          encodeFrame(frames, 0, 8, 0, 0, update)
          encodeFrame(frames, updateFrameSize, 8, 0, stream, update)
          await this.write(frames)
        }
        if (flags & 1) check(!this.partial.get(stream)?.length)
        return
      }
      case 3:
        check(length === 4 && stream > 0)
        check(this.ended.has(stream), "IC_STREAM_RESET")
        return
      case 7:
        throw new Error("IC_REMOTE_CLOSED")
    }
  }

  private async pump() {
    let buffer = emptyBytes
    while (!this.closing) {
      const bytes = await this.socket.read(maxFrame)
      if (this.closing) return
      check(bytes?.length && bytes.length <= maxFrame, "IC_REMOTE_EOF")
      buffer = concatBytes(buffer, bytes)
      while (buffer.length >= frameHeaderSize) {
        const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)
        const length = view.getUint32(0) >>> 8
        check(length <= maxFrame)
        if (buffer.length < frameHeaderSize + length) break
        await this.receiveFrame(buffer[3], buffer[4], view.getUint32(5) & maxWindow, buffer.subarray(frameHeaderSize, frameHeaderSize + length))
        buffer = buffer.subarray(frameHeaderSize + length)
      }
    }
  }
}
