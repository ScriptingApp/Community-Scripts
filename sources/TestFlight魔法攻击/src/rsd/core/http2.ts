// RemoteXPC 的 HTTP/2 子集，不实现 HPACK。原小握手保留 sendData；
// Cryptex 上传使用 sendDataControlled，所有 DATA 都计入对端的两级窗口。
// 接收端处理 SETTINGS/PING ACK、DATA padding、流 EOF 和两级窗口补充。
import { utf8 } from "./bytes"
import { BufferedReader, StreamClosedError, writeAll, type ByteStream } from "./stream"
const PREFACE: Uint8Array = utf8("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n")
const FRAME_HEADER_LEN: number = 9
const MAX_FRAME_SIZE: number = 16384
const FrameType: { readonly Data: 0; readonly Headers: 1; readonly RstStream: 3; readonly Settings: 4; readonly Ping: 6; readonly GoAway: 7; readonly WindowUpdate: 8; } = {
  Data: 0x00,
  Headers: 0x01,
  RstStream: 0x03,
  Settings: 0x04,
  Ping: 0x06,
  GoAway: 0x07,
  WindowUpdate: 0x08,
} as const
export const Setting: { readonly MaxConcurrentStreams: 3; readonly InitialWindowSize: 4; } = {
  MaxConcurrentStreams: 0x03,
  InitialWindowSize: 0x04,
} as const
const u24 = (value: number): number[] => {
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
}
const u32 = (value: number): number[] => {
  return [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff]
}
const frame = (type: number, flags: number, streamId: number, body: Uint8Array): Uint8Array => {
  const out: Uint8Array = new Uint8Array(FRAME_HEADER_LEN + body.length)
  out.set([...u24(body.length), type, flags, ...u32(streamId)])
  out.set(body, FRAME_HEADER_LEN)
  return out
}
export class Http2Client {
  private receivedFrames = 0
  private readonly reader: BufferedReader
  private readonly pending: Map<number, Uint8Array[]> = new Map()
  private readonly ended: Set<number> = new Set()
  private readonly sentEnd = new Set<number>()
  private readonly sendWindows = new Map<number, number>()
  private connectionWindow = 65535
  private initialWindow = 65535
  private settingsReceived = false
  private constructor(private readonly stream: ByteStream, private readonly shouldStop: () => boolean) {
    this.reader = new BufferedReader(stream)
  }
  static create = async (stream: ByteStream, shouldStop: () => boolean = () => false): Promise<Http2Client> => {
    const client: Http2Client = new Http2Client(stream, shouldStop)
    await writeAll(stream, PREFACE)
    return client
  }
  sendSettings = async (settings: [
    number,
    number
  ][]): Promise<void> => {
    const body: Uint8Array = new Uint8Array(settings.length * 6)
    settings.forEach(([id, value]: [
      number,
      number
    ], index: number): void => {
      body.set([(id >> 8) & 0xff, id & 0xff, ...u32(value)], index * 6)
    })
    await writeAll(this.stream, frame(FrameType.Settings, 0, 0, body))
  }
  sendWindowUpdate = async (increment: number, streamId: number): Promise<void> => {
    await writeAll(this.stream, frame(FrameType.WindowUpdate, 0, streamId, new Uint8Array(u32(increment))))
  }
  openStream = 
  /** 开流：空 HEADERS + END_HEADERS。 */
  async (streamId: number): Promise<void> => {
    this.pending.set(streamId, this.pending.get(streamId) ?? [])
    this.sendWindows.set(streamId, this.initialWindow)
    await writeAll(this.stream, frame(FrameType.Headers, 0x04, streamId, new Uint8Array(0)))
  }
  sendData = async (payload: Uint8Array, streamId: number): Promise<void> => {
    if (payload.length === 0) {
      await writeAll(this.stream, frame(FrameType.Data, 0, streamId, payload))
      return
    }
    for (let offset: number = 0; offset < payload.length; offset += MAX_FRAME_SIZE) {
      const chunk: Uint8Array = payload.subarray(offset, Math.min(offset + MAX_FRAME_SIZE, payload.length))
      await writeAll(this.stream, frame(FrameType.Data, 0, streamId, chunk))
      this.consumeWindow(streamId, chunk.length)
    }
  }
  private consumeWindow = (streamId: number, length: number): void => {
    this.connectionWindow -= length
    this.sendWindows.set(streamId, (this.sendWindows.get(streamId) ?? this.initialWindow) - length)
  }
  // 单一读者按需泵帧；等待窗口时保留其他流的响应，不并发读取原生连接。
  sendDataControlled = async (payload: Uint8Array, streamId: number, progress: (completed: number) => void = () => {}): Promise<void> => {
    for (let offset = 0; offset < payload.length;) {
      if (this.shouldStop()) throw new Error("操作已取消")
      if (this.sentEnd.has(streamId) || this.ended.has(streamId)) throw new StreamClosedError(`HTTP/2 流 ${streamId} 已结束`)
      const budget = Math.min(MAX_FRAME_SIZE, this.connectionWindow, this.sendWindows.get(streamId) ?? this.initialWindow)
      if (budget <= 0) { await this.pump(); continue }
      const size = Math.min(budget, payload.length - offset)
      await writeAll(this.stream, frame(FrameType.Data, 0, streamId, payload.subarray(offset, offset + size)))
      this.consumeWindow(streamId, size)
      offset += size
      progress(offset)
      // 原生 write 也可能同步完成，长上传不能饿死取消和超时定时器。
      if (offset % (MAX_FRAME_SIZE * 32) < size) await new Promise<void>(resolve => setTimeout(resolve, 0))
    }
  }
  finishStream = async (streamId: number): Promise<void> => {
    if (this.shouldStop()) throw new Error("操作已取消")
    await writeAll(this.stream, frame(FrameType.Data, 0x01, streamId, new Uint8Array(0)))
    this.sentEnd.add(streamId)
    this.pending.delete(streamId)
  }
  waitForSettings = async (): Promise<void> => {
    while (!this.settingsReceived) await this.pump()
  }
  private receiveSettings = async (streamId: number, flags: number, body: Uint8Array): Promise<void> => {
    const ack: boolean = (flags & 0x01) !== 0
    if (streamId !== 0 || (ack ? body.length !== 0 : body.length % 6 !== 0)) throw new Error("HTTP/2 SETTINGS 帧格式错误")
    if (ack) return
    for (let offset = 0; offset < body.length; offset += 6) {
      const view = new DataView(body.buffer, body.byteOffset + offset, 6)
      if (view.getUint16(0, false) !== Setting.InitialWindowSize) continue
      const value = view.getUint32(2, false)
      if (value > 0x7fffffff) throw new Error("HTTP/2 初始窗口超限")
      const delta = value - this.initialWindow
      for (const [id, window] of this.sendWindows) this.sendWindows.set(id, window + delta)
      this.initialWindow = value
    }
    this.settingsReceived = true
    await writeAll(this.stream, frame(FrameType.Settings, 0x01, 0, new Uint8Array(0)))
  }
  private receivePing = async (streamId: number, flags: number, body: Uint8Array): Promise<void> => {
    if (streamId !== 0 || body.length !== 8) throw new Error("HTTP/2 PING 帧格式错误")
    if ((flags & 0x01) !== 0) return
    await writeAll(this.stream, frame(FrameType.Ping, 0x01, 0, body))
  }
  private dataPayload = (flags: number, body: Uint8Array): Uint8Array => {
    if ((flags & 0x08) === 0) return body
    if (body.length === 0 || body[0] >= body.length) throw new Error("HTTP/2 DATA padding 长度错误")
    return body.subarray(1, body.length - body[0])
  }
  private queuePayload = (streamId: number, payload: Uint8Array): void => {
    const list: Uint8Array[] | undefined = this.pending.get(streamId)
    if (!list || payload.length === 0) return
    const buffered: number = list.reduce((size: number, value: Uint8Array): number => size + value.length, 0)
    if (buffered + payload.length > 4 * 1024 * 1024) throw new Error("HTTP/2 缓冲过大")
    list.push(payload)
  }
  private receiveData = async (streamId: number, flags: number, body: Uint8Array): Promise<void> => {
    if (streamId === 0) throw new Error("HTTP/2 DATA 不能使用流 0")
    if (this.ended.has(streamId)) throw new Error(`HTTP/2 流 ${streamId} 结束后仍收到 DATA`)
    this.queuePayload(streamId, this.dataPayload(flags, body))
    if ((flags & 0x01) !== 0) this.ended.add(streamId)
    // 流控包含 padding；END_STREAM 后仍补连接窗口，避免影响其他流。
    if (body.length === 0) return
    await this.sendWindowUpdate(body.length, 0)
    await this.sendWindowUpdate(body.length, streamId)
  }
  private receiveWindow = (streamId: number, body: Uint8Array): void => {
    if (body.length !== 4) throw new Error("HTTP/2 WINDOW_UPDATE 帧格式错误")
    const increment = new DataView(body.buffer, body.byteOffset, 4).getUint32(0, false) & 0x7fffffff
    if (increment === 0) throw new Error("HTTP/2 窗口增量不能为 0")
    const current = streamId === 0 ? this.connectionWindow : this.sendWindows.get(streamId)
    if (current === undefined) return
    if (current + increment > 0x7fffffff) throw new Error("HTTP/2 发送窗口超限")
    if (streamId === 0) this.connectionWindow += increment
    else this.sendWindows.set(streamId, current + increment)
  }
  private receiveHeaders = (streamId: number, flags: number): void => {
    if (streamId === 0) throw new Error("HTTP/2 HEADERS 不能使用流 0")
    if ((flags & 0x01) !== 0) this.ended.add(streamId)
  }
  private pump = async (): Promise<void> => {
    // 等待已有缓冲数据只会继续调度微任务，因此需要定期让出执行权，
    // 使原生事件、取消信号和操作超时能够执行。
    if (++this.receivedFrames % 32 === 0) await new Promise<void>(resolve => setTimeout(resolve, 0))
    if (this.shouldStop()) throw new Error("操作已取消")
    const header: Uint8Array = await this.reader.readExact(FRAME_HEADER_LEN)
    const length: number = (header[0] << 16) | (header[1] << 8) | header[2]
    const type: number = header[3]
    const flags: number = header[4]
    const streamId: number = ((header[5] << 24) | (header[6] << 16) | (header[7] << 8) | header[8]) & 0x7fffffff
    if (length > 1048576)
      throw new Error("HTTP/2 帧过大")
    const body: Uint8Array = length > 0 ? await this.reader.readExact(length) : new Uint8Array(0)
    if (type === FrameType.Settings) return await this.receiveSettings(streamId, flags, body)
    if (type === FrameType.Ping) return await this.receivePing(streamId, flags, body)
    if (type === FrameType.Data) return await this.receiveData(streamId, flags, body)
    if (type === FrameType.Headers) return this.receiveHeaders(streamId, flags)
    if (type === FrameType.WindowUpdate) return this.receiveWindow(streamId, body)
    if (type === FrameType.GoAway) {
      const reason: string = body.length > 8 ? new TextDecoder().decode(body.subarray(8)) : ""
      throw new Error(`设备关闭了 HTTP/2 连接${reason ? `：${reason}` : ""}`)
    }
    if (type === FrameType.RstStream) {
      // 设备可在文件 END_STREAM 后收回传输流，控制/回复流仍必须正常处理错误。
      if (this.sentEnd.has(streamId)) return
      throw new Error(`设备重置了流 ${streamId}`)
    }
  }
  readData = 
  /** 先交付缓冲的 DATA；流 END_STREAM 且缓冲耗尽后抛出 EOF。 */
  async (streamId: number): Promise<Uint8Array> => {
    for (;;) {
      if (this.shouldStop()) throw new Error("操作已取消")
      const list: Uint8Array[] | undefined = this.pending.get(streamId)
      if (list && list.length > 0)
        return list.shift()!
      if (this.ended.has(streamId))
        throw new StreamClosedError(`HTTP/2 流 ${streamId} 已结束（END_STREAM）`)
      await this.pump()
    }
  }
}
