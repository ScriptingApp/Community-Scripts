import { createConnection } from "node:net"
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import type { RSDConnection } from "../connection"

const frameHeaderSize = 5
const maximumChunk = 256 * 1024
const maximumBatchFrames = 8
// Three bridge frames fit below Scripting's 1 MiB socket write limit.
const payloadPerSocketWrite = 3 * maximumChunk
const maximumQueued = 8 * 1024 * 1024
const readyFrame = 0
const dataFrame = 1
const ackFrame = 2
const endFrame = 3
const continuationFrame = 5
const bufferedFrame = 6
const trackedFrame = 7
const deliveredFrame = 8

export type WorkerEndpoint = {
  port: number
  token: string
  maxBatchFrames?: number
  bufferedWrite?: boolean
  preferredWriteSize?: number
  drainOnClose?: boolean
}
export const connectChannel = async ({
  port, token, maxBatchFrames = 1, bufferedWrite = false, preferredWriteSize, drainOnClose = false,
}: WorkerEndpoint): Promise<RSDConnection> => {
  const batchFrames = Number.isInteger(maxBatchFrames) && maxBatchFrames > 0
    ? Math.min(maxBatchFrames, maximumBatchFrames) : 1
  const canBuffer = bufferedWrite === true
  const key = new Uint8Array(Buffer.from(token, "hex"))
  const nonce = new Uint8Array(randomBytes(16))
  const proof = (role: "client" | "server") =>
    createHmac("sha256", key).update(`IPA-Tool/RSD/1/${role}`).update(nonce).digest()
  const auth = new Uint8Array(80)
  auth.set(new Uint8Array(createHash("sha256").update(key).digest()))
  auth.set(nonce, 32)
  auth.set(new Uint8Array(proof("client")), 48)
  const expectedProof = new Uint8Array(proof("server"))
  const connection = createConnection({ host: "127.0.0.1", port, noDelay: true })
  const ready = Promise.withResolvers<void>()
  const drained = drainOnClose ? Promise.withResolvers<void>() : undefined
  const incoming: Uint8Array[] = []
  let partial: Uint8Array = new Uint8Array()
  let queued = 0
  let live = false
  let ended = false
  let failure: Error | undefined
  let waitingRead: (() => void) | undefined
  let waitingAck: ReturnType<typeof Promise.withResolvers<void>> | undefined
  const deliveries: (() => void)[] = []
  let writes = Promise.resolve()
  let closing: Promise<void> | undefined

  const finish = (error?: Error) => {
    if (ended) return
    ended = true
    failure = error
    deliveries.length = 0
    const cause = error ?? new Error("RSD_TRANSPORT_CONNECTION_LOST")
    if (!live) ready.reject(cause)
    waitingAck?.reject(cause)
    waitingRead?.()
    connection.destroy()
  }
  const send = (bytes: Uint8Array) => new Promise<void>((resolve, reject) =>
    connection.write(bytes, error => error ? reject(error) : resolve()))
  const sendBatch = async (bytes: Uint8Array, begin: number, end: number, finalFrame: number) => {
    for (let offset = begin; offset < end; offset += payloadPerSocketWrite) {
      if (ended) throw failure ?? new Error("RSD_TRANSPORT_CONNECTION_LOST")
      const stop = Math.min(offset + payloadPerSocketWrite, end)
      const length = stop - offset
      const frames = new Uint8Array(length + frameHeaderSize * Math.ceil(length / maximumChunk))
      const headers = new DataView(frames.buffer)
      for (let start = offset, at = 0; start < stop;) {
        const next = Math.min(start + maximumChunk, stop)
        const payload = bytes.subarray(start, next)
        frames[at] = next === end ? finalFrame : continuationFrame
        headers.setUint32(at + 1, payload.length)
        frames.set(payload, at + frameHeaderSize)
        at += frameHeaderSize + payload.length
        start = next
      }
      await send(frames)
    }
  }

  connection.on("error", finish)
  if (drained) connection.on("end", () => finish())
  connection.on("close", () => {
    finish(new Error("RSD_TRANSPORT_CONNECTION_LOST"))
    drained?.resolve()
  })
  connection.on("connect", () => { void send(auth).catch(finish) })
  connection.on("data", (data: Uint8Array) => {
    if (ended) return
    const bytes = new Uint8Array(partial.length + data.length)
    bytes.set(partial)
    bytes.set(data, partial.length)
    const view = new DataView(bytes.buffer)
    let offset = 0
    while (bytes.length - offset >= frameHeaderSize && !ended) {
      const type = bytes[offset]
      const length = view.getUint32(offset + 1)
      if (length > maximumChunk) {
        finish(new Error("RSD_TRANSPORT_INVALID_FRAME"))
        return
      }
      const end = offset + frameHeaderSize + length
      if (end > bytes.length) break
      const payload = bytes.subarray(offset + frameHeaderSize, end)
      offset = end
      if (type === readyFrame && !live && length === expectedProof.length && timingSafeEqual(payload, expectedProof)) {
        live = true
        ready.resolve()
      } else if (type === dataFrame && length && live && queued + length <= maximumQueued) {
        incoming.push(payload)
        queued += length
        waitingRead?.()
      } else if (type === ackFrame && !length && waitingAck) {
        const ack = waitingAck
        waitingAck = undefined
        ack.resolve()
      } else if (type === deliveredFrame && !length && deliveries.length) {
        void Promise.try(() => deliveries.shift()?.()).catch(finish)
      } else if (type === endFrame && !length && live) {
        finish()
      } else {
        finish(new Error("RSD_TRANSPORT_CONNECTION_LOST"))
      }
    }
    partial = bytes.subarray(offset)
  })
  const opening = setTimeout(() => finish(new Error("RSD_TRANSPORT_OPEN_TIMEOUT")), 10_000)
  try {
    await ready.promise
  } finally {
    clearTimeout(opening)
  }

  const enqueue = (work: () => Promise<void>) => {
    const result = writes.then(work)
    writes = result.catch(() => {})
    return result
  }
  const confirmWrite = async (sendBytes: () => Promise<void>) => {
    if (ended) throw failure ?? new Error("RSD_TRANSPORT_CONNECTION_LOST")
    const ack = waitingAck = Promise.withResolvers<void>()
    const timeout = setTimeout(() => finish(new Error("RSD_TRANSPORT_WRITE_TIMEOUT")), 35_000)
    try {
      await Promise.all([sendBytes(), ack.promise])
    } catch (error) {
      finish(error instanceof Error ? error : new Error("RSD_TRANSPORT_CONNECTION_LOST"))
      throw error
    } finally {
      clearTimeout(timeout)
    }
  }
  const close = async () => {
    if (!drained) return finish()
    const deadline = setTimeout(() => drained.reject(new Error("RSD_TRANSPORT_CLOSE_TIMEOUT")), 15_000)
    try {
      if (!ended) connection.end()
      await drained.promise
      if (failure) throw failure
    } finally {
      clearTimeout(deadline)
      finish()
    }
  }
  return {
    bufferedWrite: canBuffer,
    preferredWriteSize,
    async read(maximum) {
      if (!Number.isSafeInteger(maximum) || maximum < 1) throw new Error("RSD_TRANSPORT_READ_SIZE")
      while (!incoming.length && !ended) {
        if (waitingRead) throw new Error("RSD_TRANSPORT_CONCURRENT_READ")
        await new Promise<void>(resolve => { waitingRead = resolve })
        waitingRead = undefined
      }
      if (!incoming.length && failure) throw failure
      if (!incoming.length) return null
      const first = incoming[0]
      const result = first.subarray(0, maximum)
      if (result.length === first.length) incoming.shift()
      else incoming[0] = first.subarray(result.length)
      queued -= result.length
      return result
    },
    write(bytes, options) {
      return enqueue(async () => {
        const batchSize = (options?.batch ? batchFrames : 1) * maximumChunk
        const buffer = options?.buffered === true && canBuffer
        for (let offset = 0; offset < bytes.length; offset += batchSize) {
          const end = Math.min(offset + batchSize, bytes.length)
          const delivered = buffer && end === bytes.length ? options.onDelivered : undefined
          await confirmWrite(() => {
            if (delivered) deliveries.push(delivered)
            return sendBatch(bytes, offset, end, delivered ? trackedFrame : buffer ? bufferedFrame : dataFrame)
          })
        }
      })
    },
    close: () => closing ??= close(),
  }
}
