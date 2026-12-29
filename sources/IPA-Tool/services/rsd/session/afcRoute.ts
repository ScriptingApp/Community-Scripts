import { AbortController, type AbortSignal } from "scripting"
import { connectionFailureDetails, diagnosticCode } from "../../../utils/connectionDiagnostics"
import { serviceRoutesByPath, type AfcService, type RsdService } from "../routes"
import { findAlternatePairedChannel } from "../transport/pairing/discovery"
import { bounded } from "../transport/stream"
import type { ReadServices, Session } from "./connection"
import { readPairing } from "./pairingStore"

const compactThreshold = 8 * 1024 ** 2
const alternateThreshold = 64 * 1024 ** 2
type WireGuardUpload = { compact?: true; close?: () => Promise<void> }

const prepareWireGuardUpload = async (
  active: Extract<Session, { kind: "remote" }>, service: Extract<AfcService, RsdService>, localPath: string,
  readServices: ReadServices, sourceSignal: AbortSignal,
): Promise<WireGuardUpload | undefined> => {
  const { path, target, worker } = active
  const record = readPairing()
  if (record?.identifier === undefined) return
  let upload: WireGuardUpload | undefined
  let phase = "pairing"
  let attached = false
  let detaching: Promise<void> | undefined
  const detach = () => detaching ??= worker.detachRoute().catch(() => {})
  const controller = new AbortController()
  const { signal } = controller
  const cancel = () => controller.abort(sourceSignal.reason)
  sourceSignal.addEventListener("abort", cancel)
  const startedAt = Date.now()
  const deadline = setTimeout(() => controller.abort(new Error("RSD_TRANSPORT_TIMEOUT")), 3500)
  try {
    sourceSignal.throwIfAborted()
    const route = await findAlternatePairedChannel(record, target, signal, async () => {
      upload = {}
      const size = await bounded(FileManager.stat(localPath), 1200, signal).then(file => file.size, () => 0)
      signal.throwIfAborted()
      if (size > 0 && size < compactThreshold) upload.compact = true
      return size > alternateThreshold
    }, path)
    if (!route) return upload
    phase = "tunnel-request"
    await (async () => {
      const { port, key } = await bounded(route.channel.openTunnel(), 1200, signal)
      attached = true
      await worker.attachRoute(route.target.host, port, key, signal)
    })().finally(() => route.channel.close())
    phase = "rsd-discovery"
    const discovery = await worker.connect({ operation: "discovery", alternate: true }, 2500, signal)
    const services = await readServices(discovery, signal, path.kind).finally(() => discovery.close())
    const port = services[service]
    if (!port) throw new Error("RSD_SERVICE_UNAVAILABLE")
    await worker.register({ [service]: port }, signal, true)
    return { close: detach }
  } catch (error) {
    if (!signal.aborted || diagnosticCode(signal.reason) === "RSD_TRANSPORT_TIMEOUT")
      console.warn("[AFC alternate]", "fallback", connectionFailureDetails(error, phase, startedAt))
    if (attached) await detach()
    return upload
  } finally {
    clearTimeout(deadline)
    sourceSignal.removeEventListener("abort", cancel)
  }
}

export const openAfcRoute = async (
  active: Session, localPath: string, signal: AbortSignal, readServices: ReadServices,
) => {
  const { backend, service } = serviceRoutesByPath[active.path.kind].afc
  if (backend === "rsd" && !Object.hasOwn(active.services, service)) throw new Error("RSD_SERVICE_UNAVAILABLE")
  const channel = await active.worker.connect({ operation: "invoke", service, input: localPath }, 15_000, signal)
  if (backend === "classic" || active.kind !== "remote" || !active.path.alternateHosts?.length) return { channel }
  let wireGuard: WireGuardUpload | undefined
  let closing: Promise<void> | undefined
  return {
    channel: { ...channel, close: () => closing ??= channel.close().finally(() => wireGuard?.close?.()) },
    prepareWriters: async (signal: AbortSignal) => {
      wireGuard = await prepareWireGuardUpload(active, service, localPath, readServices, signal)
      signal.throwIfAborted()
      return wireGuard?.compact === true
    },
  }
}
