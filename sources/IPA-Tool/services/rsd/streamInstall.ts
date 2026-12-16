import type { AbortSignal } from "scripting"
import { attachRSDTunnel } from "./loopback"
import { closeRSDResource } from "./session"
import { installStream, type StreamInstallAsset, type StreamInstallEvent } from "./protocol/installCoordination"
import { openHomeInstallControl } from "./protocol/homeInstallControl"

export { type StreamInstallAsset, type StreamInstallEvent, type StreamInstallResult } from "./protocol/installCoordination"

export const installStreamedPackage = async (
  asset: StreamInstallAsset, source: AsyncIterable<Data>, signal: AbortSignal,
  onEvent: (event: StreamInstallEvent) => void, beforeWrite?: () => Promise<void>,
) => {
  signal.throwIfAborted()
  const tunnel = await attachRSDTunnel(signal)
  if (!tunnel) throw new Error("RSD_TUNNEL_UNAVAILABLE")
  let homeControl: Awaited<ReturnType<typeof openHomeInstallControl>> | undefined
  try {
    signal.throwIfAborted()
    const control = await openHomeInstallControl(tunnel, asset.bundleId, signal)
    homeControl = control
    const waitForResume = () => control.waitForResume(beforeWrite)
    const serviceName = "com.apple.remote.installcoordination_proxy"
    const socket = await tunnel.connect({ serviceName, timeout: 30_000 })
    return await installStream(socket, asset, source, signal, onEvent, waitForResume)
  } finally {
    await homeControl?.close()
    await closeRSDResource(tunnel)
  }
}
