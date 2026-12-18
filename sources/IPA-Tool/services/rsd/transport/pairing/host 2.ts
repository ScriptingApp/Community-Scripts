import { randomBytes } from "node:crypto"
import { createServer } from "node:net"
import type { AbortSignal } from "scripting"
import type { RSDConnection } from "../connection"
import { bounded } from "../stream"
import { wrapSocket } from "../tcp"
import { authenticationTag } from "./discovery"
import { publishPairing } from "./announcement"
import { acceptPairing, type PairableIdentity } from "./setup"
import type { PairingCredentials } from "./wire"

export type PairingStage = "waiting" | "pairing" | "verifying"
export type PairingProgress = (stage: PairingStage, deadline?: number) => void

export const pairLocalDevice = async (signal: AbortSignal, onStage: PairingProgress) => {
  const deadline = Date.now() + 180_000
  const identity: PairableIdentity = {
    identifier: UUID.string(), name: "ipa-tool", model: "Mac17,7", altIrk: new Uint8Array(randomBytes(16)),
  }
  const result = Promise.withResolvers<PairingCredentials>()
  const listening = Promise.withResolvers<void>()
  let connection: RSDConnection | undefined
  let announcement: Awaited<ReturnType<typeof publishPairing>> | undefined
  let stopped = false
  const server = createServer({ noDelay: true }, socket => {
    if (stopped || connection) { socket.destroy(); return }
    connection = wrapSocket(socket)
    onStage("pairing", deadline)
    void acceptPairing(connection, identity).then(result.resolve, result.reject)
  })
  server.on("error", error => { listening.reject(error); result.reject(error) })
  void result.promise.catch(() => {})
  try {
    signal.throwIfAborted()
    server.listen({ host: "0.0.0.0", port: 0 }, () => {
      if (stopped) { server.close(); return }
      listening.resolve()
    })
    await bounded(listening.promise, 3000, signal)
    const address = server.address()
    if (!address || typeof address === "string") throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED")
    announcement = await publishPairing(identity.identifier, address.port, {
      identifier: identity.identifier, name: identity.name, model: identity.model,
      authTag: Buffer.from(authenticationTag(identity.altIrk, identity.identifier)).toString("base64"),
      flags: "1", ver: "26", minVer: "17",
    }, signal)
    void announcement.closed.catch(result.reject)
    if (!connection) onStage("waiting", deadline)
    return await bounded(result.promise, Math.max(0, deadline - Date.now()), signal)
  } catch (error) {
    if ((error as Error)?.message === "RSD_TRANSPORT_TIMEOUT") throw new Error("RSD_PAIRING_SETUP_TIMEOUT")
    throw error
  } finally {
    stopped = true
    identity.altIrk.fill(0)
    await connection?.close()
    if (server.listening) server.close()
    await announcement?.close()
  }
}
