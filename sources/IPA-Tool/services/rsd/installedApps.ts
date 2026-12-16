import type { AbortSignal } from "scripting"
import { attachRSDTunnel, ensureLoopbackTunnel, readLoopbackStatus } from "./loopback"
import { browseInstalledApps, type InstalledAppRecord } from "./protocol/installationProxy"
import { closeRSDResource, withRSDSession } from "./session"

export const readInstalledApps = async (
  startupSignal?: AbortSignal,
): Promise<InstalledAppRecord[] | undefined> => {
  if (Device.isiOSAppOnMac || typeof VPN === "undefined" || typeof DeviceServices === "undefined") return
  let tunnel: VPNRSDTunnel | null | undefined
  try {
    if (startupSignal) {
      const state = await readLoopbackStatus(startupSignal)
      if (state?.status !== "paired" && state?.status !== "tunnel_open") return
      if ((await ensureLoopbackTunnel(startupSignal, 30_000))?.ready !== true) return
    }
    startupSignal?.throwIfAborted()
    tunnel = await attachRSDTunnel(startupSignal)
    startupSignal?.throwIfAborted()
    if (!tunnel) return
    return await withRSDSession(tunnel, startupSignal, session => browseInstalledApps(session, startupSignal))
  } catch {
    return undefined
  } finally {
    await closeRSDResource(tunnel)
  }
}
