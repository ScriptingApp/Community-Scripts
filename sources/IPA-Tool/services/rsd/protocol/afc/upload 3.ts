import type { AbortSignal } from "scripting"
import type { RSDConnection } from "../../transport/connection"
import { bounded, readExact } from "../../transport/stream"

const start = Uint8Array.of(1)
const startTestFlight = Uint8Array.of(4)
const remove = Uint8Array.of(2)
const retain = Uint8Array.of(3)
const progressTimeout = 30_000
const cleanupTimeout = 8_000
const decoder = new TextDecoder()

export const afcService = "com.apple.afc.shim.remote"
export type AfcUploadProgress = { transferred: number; total: number; bytesPerSecond?: number }

type AfcUploadMetrics = {
  sourceBytes: number
  firstAckSeconds: number
  inspectionSeconds?: number
  mode: "raw" | "lzfse"
  connections: number
  alternateConnections: number
  alternateError?: string
  packingSeconds?: number
  afcWriteSeconds?: number
}

export class AfcUpload {
  private closing?: Promise<void>

  private constructor(private readonly connection: RSDConnection) {}

  static async prepare(connection: RSDConnection, signal: AbortSignal) {
    const upload = new AfcUpload(connection)
    try {
      const reply = await bounded(upload.readEvent(), 15_000, signal)
      if (reply.ready !== true) throw new Error(reply.error ?? "AFC_UPLOAD_NOT_READY")
      return upload
    } catch (error) {
      await upload.close()
      throw error
    }
  }

  private async readEvent() {
    const length = new DataView((await readExact(this.connection, 4)).buffer).getUint32(0)
    if (length < 2 || length > 1024) throw new Error("AFC_INVALID_UPLOAD_EVENT")
    const event = JSON.parse(decoder.decode(await readExact(this.connection, length)))
    if (!event || typeof event !== "object" || Array.isArray(event)) throw new Error("AFC_INVALID_UPLOAD_EVENT")
    return event as {
      transferred?: number; total?: number; elapsed?: number; complete?: boolean
      ready?: boolean; removed?: boolean; retained?: boolean; error?: string; cleanupError?: string
      metrics?: AfcUploadMetrics
    }
  }

  async run(
    testFlight: boolean, signal: AbortSignal, progress: (value: AfcUploadProgress) => void,
    cleanup: (error: Error) => void,
  ) {
    signal.throwIfAborted()
    let cancelling: Promise<void> | undefined
    const cancel = () => {
      cancelling ??= bounded(this.connection.write(remove), cleanupTimeout)
      void cancelling.catch(() => this.close().catch(cleanup))
    }
    signal.addEventListener("abort", cancel)
    try {
      await bounded(this.connection.write(testFlight ? startTestFlight : start), progressTimeout)
      progress({ transferred: 0, total: 0 })
      let transferred = 0
      let expectedTotal: number | undefined
      let lastElapsed = 0
      let sampleTime = 0
      let sampleBytes = 0
      let bytesPerSecond: number | undefined
      while (true) {
        const event = await bounded(this.readEvent(), cancelling ? cleanupTimeout : progressTimeout)
        if (typeof event.cleanupError === "string") cleanup(new Error(event.cleanupError))
        if (event.removed === true) {
          await cancelling
          signal.throwIfAborted()
          throw new Error("AFC_UPLOAD_CANCELLED")
        }
        if (typeof event.error === "string") {
          signal.throwIfAborted()
          throw new Error(event.error)
        }
        const { transferred: bytes, total, elapsed } = event
        if (typeof bytes !== "number" || !Number.isSafeInteger(bytes) || bytes < transferred ||
            typeof total !== "number" || !Number.isSafeInteger(total) || total < bytes ||
            (expectedTotal !== undefined && expectedTotal !== total) ||
            typeof elapsed !== "number" || !Number.isFinite(elapsed) || elapsed < lastElapsed ||
            (event.complete === true) !== (bytes === total))
          throw new Error("AFC_INVALID_UPLOAD_PROGRESS")
        if (cancelling) continue
        transferred = bytes
        expectedTotal = total
        lastElapsed = elapsed
        const sinceSample = elapsed - sampleTime
        if (event.complete) bytesPerSecond = elapsed > 0 ? transferred / elapsed : undefined
        else if (sinceSample > 0 && (bytesPerSecond === undefined || sinceSample >= 1)) {
          bytesPerSecond = (transferred - sampleBytes) / sinceSample
          sampleTime = elapsed
          sampleBytes = transferred
        }
        progress({ transferred, total, bytesPerSecond })
        if (!event.complete || cancelling) continue
        return { total, uploadSeconds: elapsed, metrics: event.metrics }
      }
    } finally {
      signal.removeEventListener("abort", cancel)
    }
  }

  async remove() {
    await bounded(this.connection.write(remove), cleanupTimeout)
    const event = await bounded(this.readEvent(), cleanupTimeout)
    if (event.removed !== true || typeof event.cleanupError === "string")
      throw new Error(event.cleanupError ?? event.error ?? "AFC_INVALID_CLEANUP_REPLY")
  }

  async retainForInstall() {
    await bounded(this.connection.write(retain), cleanupTimeout)
    const event = await bounded(this.readEvent(), cleanupTimeout)
    if (event.retained !== true) throw new Error(event.error ?? "AFC_INVALID_RETENTION_REPLY")
  }

  close() {
    return this.closing ??= this.connection.close()
  }
}
