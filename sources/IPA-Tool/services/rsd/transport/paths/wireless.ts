import type { AbortSignal } from "scripting"
import { diagnosticCode } from "../../../../utils/connectionDiagnostics"
import { connectTCP } from "../tcp"
import type { WirelessPath } from "./types"

const vpnHost = "10.7.0.1"
const alternateVpnHost = "10.7.0.2"

export const wirelessPath = (host: string): WirelessPath => ({
  kind: "wireless", host, ...(host === vpnHost && { alternateHosts: [alternateVpnHost] }),
})

export const vpnPath = (): WirelessPath => wirelessPath(vpnHost)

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
