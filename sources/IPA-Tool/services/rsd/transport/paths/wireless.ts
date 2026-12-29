import type { AbortSignal } from "scripting"
import { diagnosticCode } from "../../../../utils/connectionDiagnostics"
import { connectTCP } from "../tcp"
import type { WirelessPath } from "./types"

export const vpnLoopback = {
  primaryHost: "10.7.0.1",
  alternateHost: "10.7.0.2",
  pairingPorts: { first: 49152, last: 51200 },
} as const

export const wirelessPath = (host: string): WirelessPath => ({
  kind: "wireless", host, ...(host === vpnLoopback.primaryHost && { alternateHosts: [vpnLoopback.alternateHost] }),
})

export const vpnPath = (): WirelessPath => wirelessPath(vpnLoopback.primaryHost)

export const connectAlternateTCP = async (primary: WirelessPath, port: number, signal: AbortSignal) => {
  for (const host of primary.alternateHosts ?? []) {
    signal.throwIfAborted()
    try {
      return { path: wirelessPath(host), connection: await connectTCP(host, port, 350, signal) }
    } catch (error) {
      signal.throwIfAborted()
      if (["SCRIPT_API_ACCESS_DENIED", "RSD_PERMISSION_DENIED", "ERR_PRO_REQUIRED"].includes(String(diagnosticCode(error)))) throw error
    }
  }
}
