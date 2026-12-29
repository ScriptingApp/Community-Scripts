import { randomBytes } from "node:crypto"
import type { AbortSignal } from "scripting"
import type { RSDConnection } from "../transport/connection"
import { bounded } from "../transport/stream"
import { RemoteXpc } from "./wire/remoteXpc"
import { XpcUuid } from "./wire/xpcCodec"

export const discoverServices = async (socket: RSDConnection, signal: AbortSignal, names: readonly string[]) => {
  const listing = Promise.withResolvers<Record<string, unknown>>()
  const session = await RemoteXpc.open(socket, signal, value => {
    if (value.Services && typeof value.Services === "object" && !Array.isArray(value.Services))
      listing.resolve(value.Services as Record<string, unknown>)
  })
  try {
    const uuid = new Uint8Array(randomBytes(16))
    uuid[6] = (uuid[6] & 15) | 64
    uuid[8] = (uuid[8] & 63) | 128
    await session.request({
      MessageType: "Handshake", MessagingProtocolVersion: 7, UUID: new XpcUuid(uuid),
      Properties: { RemoteXPCVersionFlags: 0x0100000000000006n, SensitivePropertiesVisible: true }, Services: {},
    })
    const advertised = await session.readWhileOpen(() => bounded(listing.promise, 12_000, signal))
    const ports: Record<string, number> = Object.create(null)
    for (const name of names) {
      const value = advertised[name]
      const port = Number((value as { Port?: unknown } | null)?.Port)
      if (Number.isInteger(port) && port > 0 && port <= 65535) ports[name] = port
    }
    if (!Object.keys(ports).length) throw new Error("RSD_SERVICE_UNAVAILABLE")
    return ports
  } finally {
    await session.close()
  }
}
