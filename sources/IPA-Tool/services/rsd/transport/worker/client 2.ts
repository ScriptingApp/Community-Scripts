import { randomBytes, timingSafeEqual } from "node:crypto"
import { createServer } from "node:net"
import { Script, type AbortSignal } from "scripting"
import { ConnectionDiagnostic } from "../../../../utils/connectionDiagnostics"
import { connectChannel } from "./channel"
import type { RSDConnection } from "../connection"
import { bounded, readExact } from "../stream"
import { wrapSocket } from "../tcp"

const limit = 8192
const validPort = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 65535
const decoder = new TextDecoder("utf-8", { fatal: true })
const encoder = new TextEncoder()

const readControl = async (connection: RSDConnection) => {
  const length = new DataView((await readExact(connection, 4)).buffer).getUint32(0)
  if (!length || length > limit) throw new Error("RSD_TRANSPORT_CONTROL_SIZE")
  const message: unknown = JSON.parse(decoder.decode(await readExact(connection, length)))
  if (!message || typeof message !== "object" || Array.isArray(message))
    throw new Error("RSD_TRANSPORT_CONTROL_REPLY")
  return message as Record<string, unknown>
}

const writeControl = (connection: RSDConnection, value: object) => {
  const payload = encoder.encode(JSON.stringify(value))
  if (payload.length > limit) throw new Error("RSD_TRANSPORT_CONTROL_SIZE")
  const frame = new Uint8Array(4 + payload.length)
  new DataView(frame.buffer).setUint32(0, payload.length)
  frame.set(payload, 4)
  return connection.write(frame)
}

type Request =
  | { operation: "discovery"; alternate?: true }
  | { operation: "service"; service: string }
  | { operation: "invoke"; service: string; input: string; compact?: true }
  | { operation: "register"; services: Record<string, number>; alternate?: true }
  | { operation: "attachRoute"; host: string; port: number; psk: string }
  | { operation: "detachRoute" }

type EndpointRequest = Extract<Request, { operation: "discovery" | "service" | "invoke" }>

export const supportsRsdWorker = () => typeof Python !== "undefined" && typeof Python.runFile === "function"

export class RsdWorker {
  private queue = Promise.resolve()
  private closing?: Promise<void>

  private constructor(
    private readonly control: RSDConnection,
    readonly closed: Promise<void>,
    private readonly state: { alive: boolean },
    private readonly port: number,
    private readonly preferredWriteSize?: number,
  ) {}

  static async open(host: string, port: number, key: Uint8Array, signal: AbortSignal, options: Record<string, string>) {
    if (!supportsRsdWorker()) throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE")
    const token = randomBytes(32)
    const accepted = Promise.withResolvers<RSDConnection>()
    const listening = Promise.withResolvers<void>()
    const disconnected = Promise.withResolvers<void>()
    const candidates = new Set<RSDConnection>()
    const state = { alive: false }
    let selected: RSDConnection | undefined
    let disposed = false
    const server = createServer({ noDelay: true }, socket => {
      if (disposed || selected || candidates.size >= 4) {
        socket.destroy()
        return
      }
      const candidate = wrapSocket(socket)
      candidates.add(candidate)
      socket.once("close", () => {
        candidates.delete(candidate)
        if (selected !== candidate) return
        state.alive = false
        disconnected.resolve()
      })
      void bounded(readControl(candidate), 1500, signal).then(reply => {
        const supplied = typeof reply.token === "string" ? Buffer.from(reply.token, "hex") : undefined
        if (disposed || selected || !supplied || supplied.length !== token.length || !timingSafeEqual(supplied, token)) {
          void candidate.close()
          return
        }
        selected = candidate
        state.alive = true
        accepted.resolve(candidate)
      }, () => candidate.close())
    })
    server.on("error", listening.reject)
    try {
      signal.throwIfAborted()
      server.listen({ host: "127.0.0.1", port: 0 }, listening.resolve)
      await bounded(listening.promise, 3000, signal)
      const address = server.address()
      if (!address) throw new Error("RSD_TRANSPORT_BOOTSTRAP_ADDRESS")
      void Python.runFile(`${Script.directory}/services/rsd/rsd_worker.py`, {
        env: { SCRIPTING_IPA_RSD: JSON.stringify({ port: address.port, token: token.toString("hex") }) },
      }).then(result => {
        if (result.exitCode !== 0) accepted.reject(new Error("RSD_TRANSPORT_WORKER_START_FAILED"))
      }, error => {
        if (error?.code === "SCRIPT_API_ACCESS_DENIED") accepted.reject(new Error("RSD_PERMISSION_DENIED"))
        else accepted.reject(error)
      })
      const connection = await bounded(accepted.promise, 7000, signal)
      server.close()
      await bounded(writeControl(connection, {
        host, port, psk: Buffer.from(key).toString("hex"), options,
      }), 3000, signal)
      const ready = await bounded(readControl(connection), 18_000, signal)
      if (typeof ready.error === "string") {
        const code = ready.error === "RSD_CTYPES_OPENSSL_UNAVAILABLE" ? ready.error : "RSD_TRANSPORT_TUNNEL_FAILED"
        const phase = ready.stage === "tcp" || ready.stage === "tls" ? ready.stage : "tunnel-handshake"
        const errno = typeof ready.errno === "number" && Number.isSafeInteger(ready.errno) ? ready.errno : undefined
        throw new Error(code, { cause: new ConnectionDiagnostic(phase, ready.error, errno === undefined ? undefined : { errno }) })
      }
      if (!state.alive || !validPort(ready.port) ||
          (ready.tls as { backend?: unknown } | undefined)?.backend !== "ctypes-openssl")
        throw new Error("RSD_TRANSPORT_TUNNEL_FAILED")
      const writeSize = typeof ready.preferredWriteSize === "number" ? ready.preferredWriteSize : undefined
      return new RsdWorker(connection, disconnected.promise, state, ready.port, writeSize)
    } catch (error) {
      await selected?.close()
      throw error
    } finally {
      disposed = true
      token.fill(0)
      if (server.listening) server.close()
      for (const candidate of candidates) if (candidate !== selected) void candidate.close()
    }
  }

  get alive() {
    return this.state.alive && !this.closing
  }

  private request(command: Request) {
    const reply = this.queue.then(async () => {
      if (!this.alive) throw new Error("RSD_TRANSPORT_WORKER_EXITED")
      const response = await bounded((async () => {
        await writeControl(this.control, command)
        return readControl(this.control)
      })(), 3000).catch(async error => {
        this.state.alive = false
        await this.control.close()
        throw error
      })
      if (typeof response.error === "string") throw new Error(response.error)
      return response
    })
    this.queue = reply.then(() => {}, () => {})
    return reply
  }

  async register(services: Record<string, number>, signal: AbortSignal, alternate?: true) {
    const response = await bounded(this.request({ operation: "register", services, alternate }), 4000, signal)
    if (response.registered !== true) throw new Error("RSD_TRANSPORT_SERVICE_TABLE")
  }

  async attachRoute(host: string, port: number, key: Uint8Array, signal: AbortSignal) {
    signal.throwIfAborted()
    const reply = await bounded(this.request({
      operation: "attachRoute", host, port, psk: Buffer.from(key).toString("hex"),
    }), 3000, signal)
    if (reply.attached !== true) throw new Error("RSD_TRANSPORT_CONTROL_REPLY")
  }

  async detachRoute() {
    if (this.alive) await this.request({ operation: "detachRoute" })
  }

  async connect(command: EndpointRequest, timeout: number, signal?: AbortSignal) {
    signal?.throwIfAborted()
    const response = await bounded(this.request(command), Math.min(timeout, 4000), signal)
    if (typeof response.token !== "string" || !/^[0-9a-f]{64}$/.test(response.token))
      throw new Error("RSD_TRANSPORT_CONTROL_REPLY")
    const opening = connectChannel({
      port: this.port, token: response.token, maxBatchFrames: 8,
      bufferedWrite: true, preferredWriteSize: this.preferredWriteSize,
    })
    try {
      return await bounded(opening, timeout, signal)
    } catch (error) {
      void opening.then(channel => channel.close(), () => {})
      throw error
    }
  }

  close(): Promise<void> {
    return this.closing ??= this.queue.then(async () => {
      if (!this.state.alive) return
      await bounded(writeControl(this.control, { operation: "stop" }), 1000)
      await bounded(this.closed, 5000)
    }).catch(() => this.control.close())
  }
}
