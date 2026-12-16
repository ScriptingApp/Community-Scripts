import type { AbortSignal } from "scripting"

export const closeRSDResource = async (resource?: { close: () => Promise<void> } | null, onCloseError?: (error: unknown) => void) => {
  await resource?.close().catch(onCloseError ?? (() => {}))
}

export async function withRSDSession<Result>(
  tunnel: VPNRSDTunnel,
  signal: AbortSignal | undefined,
  run: (session: DeviceServices.RSDSession) => Promise<Result>,
  onCloseError?: (error: unknown) => void,
): Promise<Result> {
  signal?.throwIfAborted()
  const session = await DeviceServices.openRSDSession(tunnel)
  try {
    signal?.throwIfAborted()
    return await run(session)
  } finally {
    await closeRSDResource(session, onCloseError)
  }
}
