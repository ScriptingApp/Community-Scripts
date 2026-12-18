import { randomBytes, timingSafeEqual } from "node:crypto"
import { createServer } from "node:net"
import { Script, type AbortSignal } from "scripting"
import type { RSDConnection } from "../connection"
import { bounded } from "../stream"
import { wrapSocket } from "../tcp"

const readEvent = async (connection: RSDConnection, token: Uint8Array) => {
  const bytes: number[] = []
  for (;;) {
    const chunk = await connection.read(1)
    if (!chunk?.length) throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED")
    if (chunk[0] === 10) break
    bytes.push(chunk[0])
    if (bytes.length > 4096) throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED")
  }
  const event = JSON.parse(new TextDecoder().decode(Uint8Array.from(bytes)))
  const supplied = typeof event?.token === "string" ? Buffer.from(event.token, "hex") : undefined
  if (!supplied || supplied.length !== token.length || !timingSafeEqual(supplied, token))
    throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED")
  return event
}

export const publishPairing = async (
  identifier: string, port: number, txt: Record<string, string>, signal: AbortSignal,
) => {
  const token = new Uint8Array(randomBytes(32))
  const accepted = Promise.withResolvers<RSDConnection>()
  const listening = Promise.withResolvers<void>()
  const ended = Promise.withResolvers<void>()
  const candidates = new Set<RSDConnection>()
  let selected: RSDConnection | undefined
  let stopping = false
  const server = createServer({ noDelay: true }, socket => {
    if (stopping || selected || candidates.size >= 4) { socket.destroy(); return }
    const candidate = wrapSocket(socket)
    candidates.add(candidate)
    socket.once("close", () => candidates.delete(candidate))
    void bounded(readEvent(candidate, token), 2000, signal).then(event => {
      if (stopping || selected || event.event !== "ready") { void candidate.close(); return }
      selected = candidate
      server.close()
      accepted.resolve(candidate)
      void readEvent(candidate, token).then(() => {
        if (!stopping) ended.reject(new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED"))
      }, () => {
        if (!stopping) ended.reject(new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED"))
      })
    }, () => candidate.close())
  })
  server.on("error", error => { listening.reject(error); accepted.reject(error) })
  void accepted.promise.catch(() => {})
  void ended.promise.catch(() => {})
  let worker: Promise<void> | undefined
  const close = async () => {
    stopping = true
    for (const candidate of candidates) await candidate.close()
    if (server.listening) server.close()
    await worker
  }
  try {
    signal.throwIfAborted()
    server.listen({ host: "127.0.0.1", port: 0 }, () => {
      if (stopping) { server.close(); return }
      listening.resolve()
    })
    await bounded(listening.promise, 3000, signal)
    const address = server.address()
    if (!address || typeof address === "string") throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED")
    worker = Python.runFile(`${Script.directory}/services/rsd/transport/pairing/mdns.py`, {
      env: { SCRIPTING_IPA_PAIRING: JSON.stringify({
        token: Buffer.from(token).toString("hex"), controlPort: address.port, identifier, port, txt,
      }) },
    }).then(() => {
      if (stopping) { ended.resolve(); return }
      const error = new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED")
      accepted.reject(error)
      ended.reject(error)
    }, error => {
      const failure = error?.code === "SCRIPT_API_ACCESS_DENIED" ? new Error("RSD_PERMISSION_DENIED") : error
      accepted.reject(failure)
      ended.reject(failure)
    })
    await bounded(accepted.promise, 12_000, signal)
    return { close, closed: ended.promise }
  } catch (error) {
    await close()
    throw error
  }
}
