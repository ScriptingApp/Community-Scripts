import { AbortController, type AbortSignal } from "scripting"
import { isMacHost } from "../../../polyfill/device"
import { connectionFailureDetails, diagnosticCode } from "../../../utils/connectionDiagnostics"
import {
  clearPairingTarget, readPairing, readPairingTarget, savePairing, savePairingTarget,
} from "./pairingStore"
import type { RSDConnection } from "../transport/connection"
import { findAlternatePairedChannel, findPairedChannel, samePairingTarget, type PairingTarget } from "../transport/pairing/discovery"
import type { PairingCredentials } from "../transport/pairing/wire"
import { bounded } from "../transport/stream"
import { RsdWorker, supportsRsdWorker } from "../transport/worker/client"

type ServiceTable = Record<string, number>
type Session = { worker: RsdWorker; services: ServiceTable; target: PairingTarget }
type ReadServices = (connection: RSDConnection, signal: AbortSignal) => Promise<ServiceTable>
type OpeningDiagnostic = { phase: string; attempts: number }
type AfcRoute = { compact?: true; close?: () => Promise<void> }

const compactAfcThreshold = 8 * 1024 ** 2
const alternateAfcThreshold = 64 * 1024 ** 2

const samePairing = (incoming: PairingCredentials, current: PairingCredentials | undefined) =>
  current?.identifier === incoming.identifier && current.privateKey === incoming.privateKey && current.altIrk === incoming.altIrk

export const createRsdConnection = (readServices: ReadServices, workerOptions: () => Record<string, string>) => {
  let session: Session | undefined
  let opening: { controller: AbortController; result: Promise<Session> } | undefined
  let closing: Promise<void> | undefined
  let reconfiguration: { controller: AbortController; finished: Promise<void> } | undefined
  let stopping = false
  let reconnecting = false
  let installers = 0
  let pairingRevision = 0
  const pairingListeners = new Set<() => void>()
  const serviceListeners = new Set<() => void>()

  const isRsdSupported = () => !isMacHost() && supportsRsdWorker()
  const getRsdPairingRevision = () => pairingRevision
  const subscribe = (listeners: Set<() => void>, listener: () => void) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }

  const setSession = (next?: Session) => {
    if (next === session) return
    session = next
    serviceListeners.forEach(listener => listener())
  }

  const openSession = async (record: PairingCredentials, signal: AbortSignal, diagnostic: OpeningDiagnostic) => {
    const cached = readPairingTarget()
    const { channel, target, attempts } = await findPairedChannel(record, cached, signal)
    diagnostic.attempts = attempts
    let worker: RsdWorker | undefined
    try {
      signal.throwIfAborted()
      diagnostic.phase = "tunnel-request"
      if (!samePairingTarget(cached, target)) savePairingTarget(target)
      const { port, key } = await bounded(channel.openTunnel(), 15_000, signal)
      diagnostic.phase = "worker-bootstrap"
      worker = await RsdWorker.open(target.host, port, key, signal, workerOptions())
      diagnostic.phase = "rsd-discovery"
      const connection = await worker.connect({ operation: "discovery" }, 12_000, signal)
      const services = await readServices(connection, signal).finally(() => connection.close())
      await worker.register(services, signal)
      signal.throwIfAborted()
      return { worker, services, target }
    } catch (error) {
      await worker?.close()
      throw error
    } finally {
      await channel.close()
    }
  }

  const beginOpening = () => {
    const record = readPairing()
    if (!record) throw new Error("RSD_UNPAIRED")
    const controller = new AbortController()
    const startedAt = Date.now()
    const reconnect = reconnecting || session !== undefined
    const diagnostic: OpeningDiagnostic = { phase: "discovery", attempts: 0 }
    const deadline = setTimeout(() => controller.abort(new Error("RSD_TRANSPORT_TIMEOUT")), 115_000)
    const result = openSession(record, controller.signal, diagnostic).then(async next => {
      if (controller.signal.aborted) {
        await next.worker.close()
        throw controller.signal.reason
      }
      setSession(next)
      reconnecting = false
      const connectedAt = Date.now()
      console.log("[RSD tunnel]", reconnect ? "reconnected" : "connected", {
        attempts: diagnostic.attempts, elapsedMs: Math.max(0, connectedAt - startedAt),
      })
      void next.worker.closed.then(() => {
        if (session !== next) return
        reconnecting = true
        console.warn("[RSD tunnel]", "disconnected", {
          code: "RSD_TRANSPORT_WORKER_EXITED", uptimeMs: Math.max(0, Date.now() - connectedAt),
        })
        setSession()
      })
      return next
    }).catch(error => {
      const code = diagnosticCode(error)
      if (diagnosticCode(controller.signal.reason) === "RSD_TRANSPORT_CLOSED") throw error
      const phase = code === "RSD_PERMISSION_DENIED" ? "permissions" : diagnostic.phase
      console.warn("[RSD tunnel]", reconnect ? "reconnect-failed" : "connect-failed",
        connectionFailureDetails(error, phase, startedAt, diagnostic.attempts))
      throw error
    }).finally(() => {
      clearTimeout(deadline)
      if (opening?.controller === controller) opening = undefined
    })
    return { controller, result }
  }

  const getSession = async (signal?: AbortSignal, reuseOnly = false) => {
    signal?.throwIfAborted()
    if (stopping) throw new Error("RSD_TRANSPORT_CLOSED")
    if (session?.worker.alive) return session
    if (reconfiguration) throw new Error("RSD_SETTINGS_BUSY")
    if (!isRsdSupported()) throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE")
    if (reuseOnly) throw new Error("RSD_TRANSPORT_NOT_CONNECTED")
    return bounded((opening ??= beginOpening()).result, 115_000, signal)
  }

  const closeSession = () => {
    if (closing) return closing
    const pending = opening
    const current = session
    const result = closing = Promise.resolve().then(async () => {
      await Promise.allSettled([pending?.result, current?.worker.close()])
    }).finally(() => { closing = undefined })
    pending?.controller.abort(new Error("RSD_TRANSPORT_CLOSED"))
    reconnecting = false
    setSession()
    return result
  }

  const closeRsd = async () => {
    stopping = true
    const pending = reconfiguration
    pending?.controller.abort(new Error("RSD_TRANSPORT_CLOSED"))
    await Promise.all([closeSession(), pending?.finished])
  }

  const reserveRsdInstall = () => {
    if (stopping) throw new Error("RSD_TRANSPORT_CLOSED")
    if (reconfiguration) throw new Error("RSD_SETTINGS_BUSY")
    installers++
    let reserved = true
    return () => {
      if (!reserved) return
      reserved = false
      installers--
    }
  }

  const reconfigurePairing = async (change: (signal: AbortSignal) => Promise<void>, timeout?: number, signal?: AbortSignal) => {
    signal?.throwIfAborted()
    if (stopping) throw new Error("RSD_TRANSPORT_CLOSED")
    if (reconfiguration || installers) throw new Error("RSD_SETTINGS_BUSY")
    const controller = new AbortController()
    const cancel = () => controller.abort(signal?.reason ?? new Error("RSD_PAIRING_CANCELED"))
    signal?.addEventListener("abort", cancel)
    const finished = Promise.withResolvers<void>()
    reconfiguration = { controller, finished: finished.promise }
    const revision = pairingRevision
    const deadline = timeout === undefined ? undefined : setTimeout(
      () => controller.abort(new Error("RSD_PAIRING_UNREACHABLE")), timeout,
    )
    try {
      await change(controller.signal)
    } finally {
      if (deadline !== undefined) clearTimeout(deadline)
      signal?.removeEventListener("abort", cancel)
      reconfiguration = undefined
      finished.resolve()
      if (!stopping && revision !== pairingRevision) pairingListeners.forEach(listener => listener())
    }
  }

  const invalidatePairing = async () => {
    pairingRevision++
    await closeSession()
  }

  const resetRsd = (reset: () => Promise<void>) => reconfigurePairing(async () => {
    await invalidatePairing()
    await reset()
  })

  const validatePairing = async (record: PairingCredentials, signal: AbortSignal) => {
    const unchanged = samePairing(record, readPairing())
    const cached = unchanged ? readPairingTarget() : undefined
    const { channel, target } = await findPairedChannel(record, cached, signal)
    await channel.close()
    signal.throwIfAborted()
    if (unchanged && !samePairingTarget(cached, target)) savePairingTarget(target)
    if (unchanged) return
    savePairing(record)
    clearPairingTarget()
    savePairingTarget(target)
    await invalidatePairing()
  }

  const hasServices = (current: Session | undefined, names: readonly string[]) =>
    !!current?.worker.alive && names.every(name => Object.hasOwn(current.services, name))
  const hasRsdServices = (names: readonly string[]) => hasServices(session, names)
  const requireServices = async (names: readonly string[], signal?: AbortSignal, reuseOnly = false) => {
    const active = await getSession(signal, reuseOnly)
    signal?.throwIfAborted()
    if (!hasServices(active, names)) throw new Error("RSD_SERVICE_UNAVAILABLE")
    return active
  }
  const requireRsdServices = async (names: readonly string[], signal: AbortSignal) => {
    await requireServices(names, signal)
  }
  const openRSDService = async (
    service: string, signal?: AbortSignal, { timeout = 10_000, reuseOnly = false } = {},
  ) => (await requireServices([service], signal, reuseOnly)).worker.connect({ operation: "service", service }, timeout, signal)

  const prepareAfcRoute = async (
    active: Session, service: string, localPath: string, controller: AbortController,
  ): Promise<AfcRoute | undefined> => {
    let attached = false
    let compact: true | undefined
    const close = () => attached ? active.worker.detachRoute().catch(() => {}) : Promise.resolve()
    const { signal } = controller
    const startedAt = Date.now()
    let phase = "pairing"
    const deadline = setTimeout(() => controller.abort(new Error("RSD_TRANSPORT_TIMEOUT")), 3500)
    try {
      signal.throwIfAborted()
      const record = readPairing()
      if (!record) return
      const route = await findAlternatePairedChannel(record, active.target, signal, async () => {
        const size = await bounded(FileManager.stat(localPath), 1200, signal).then(file => file.size, () => 0)
        signal.throwIfAborted()
        compact = size > 0 && size < compactAfcThreshold ? true : undefined
        return size > alternateAfcThreshold
      })
      if (!route) return compact ? { compact } : undefined
      phase = "tunnel-request"
      await (async () => {
        const { port, key } = await bounded(route.channel.openTunnel(), 1200, signal)
        attached = true
        await active.worker.attachRoute(route.target.host, port, key, signal)
      })().finally(() => route.channel.close())
      phase = "rsd-discovery"
      const discovery = await active.worker.connect({ operation: "discovery", alternate: true }, 2500, signal)
      const services = await readServices(discovery, signal).finally(() => discovery.close())
      if (!Object.hasOwn(services, service)) throw new Error("RSD_SERVICE_UNAVAILABLE")
      await active.worker.register(services, signal, true)
      return { close }
    } catch (error) {
      if (!signal.aborted || diagnosticCode(signal.reason) === "RSD_TRANSPORT_TIMEOUT")
        console.warn("[AFC alternate]", "fallback", connectionFailureDetails(error, phase, startedAt))
      await close()
    } finally {
      clearTimeout(deadline)
    }
  }

  const openRsdOperation = async (service: string, localPath: string, signal: AbortSignal) => {
    const active = await requireServices([service], signal, true)
    const controller = new AbortController()
    const cancel = () => controller.abort(signal.reason)
    signal.addEventListener("abort", cancel)
    const preparing = prepareAfcRoute(active, service, localPath, controller)
    const closeRoute = async () => {
      signal.removeEventListener("abort", cancel)
      controller.abort()
      const route = await preparing
      await route?.close?.()
    }
    try {
      const route = await preparing
      signal.throwIfAborted()
      const connection = await active.worker.connect({
        operation: "invoke", service, input: localPath, compact: route?.compact,
      }, 15_000, signal)
      let closing: Promise<void> | undefined
      return { ...connection, close: () => closing ??= connection.close().finally(closeRoute) }
    } catch (error) {
      await closeRoute()
      throw error
    }
  }

  return {
    closeRsd, getRsdPairingRevision, hasRsdServices, invalidatePairing, isRsdSupported,
    onRsdPairingChanged: (listener: () => void) => subscribe(pairingListeners, listener),
    onRsdServicesChanged: (listener: () => void) => subscribe(serviceListeners, listener),
    openRSDService, openRsdOperation, reconfigurePairing, requireRsdServices, reserveRsdInstall, resetRsd, validatePairing,
  }
}
