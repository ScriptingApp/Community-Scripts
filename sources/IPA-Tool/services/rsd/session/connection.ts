import { AbortController, type AbortSignal } from "scripting"
import { isMacHost } from "../../../polyfill/device"
import { ConnectionDiagnostic, connectionFailureDetails, diagnosticCode } from "../../../utils/connectionDiagnostics"
import {
  clearPairingTarget, readPairing, readPairingTarget, savePairing, savePairingTarget,
  type StoredPairing,
} from "./pairingStore"
import { pairingPaths, type PairingKind, type RsdService } from "../routes"
import type { RSDConnection } from "../transport/connection"
import {
  findPairedChannel, findPairingEnrollmentChannel, samePairingTarget, type PairingTarget,
} from "../transport/pairing/discovery"
import type { PairingCredentials } from "../transport/pairing/wire"
import { bounded } from "../transport/stream"
import { RsdWorker, supportsRsdWorker } from "../transport/worker/client"
import { directCandidatePath, directPaths, selectedDirectPath } from "../transport/paths/direct"
import { wirelessPath } from "../transport/paths/wireless"
import type { ConnectionPath } from "../transport/paths/types"

type ServiceTable = Record<string, number>
type SessionPath = {
  [Kind in PairingKind]: {
    kind: Kind
    path: Extract<ConnectionPath, { kind: (typeof pairingPaths)[Kind] }>
  } & (Kind extends "remote" ? { target: PairingTarget } : { target?: never })
}
export type Session = { worker: RsdWorker; services: ServiceTable } & SessionPath[PairingKind]
export type ReadServices = (connection: RSDConnection, signal: AbortSignal, path: ConnectionPath["kind"]) => Promise<ServiceTable>
type OpeningDiagnostic = { phase: string; attempts: number; kind?: PairingKind; path?: ConnectionPath["kind"]; directCandidate?: number }
type CandidateResult = { diagnostic: OpeningDiagnostic } & ({ session: Session; error?: never } | { session?: never; error: unknown })
type Opening = { controller: AbortController; result: Promise<Session>; waiters: Set<object>; refusal: () => unknown }
type PairingMaterial = { classic: string; remote: PairingCredentials }
type PairingAdapters = {
  [Kind in PairingKind]: {
    timeout: number
    material: (record: StoredPairing) => PairingMaterial[Kind] | undefined
    open: (material: PairingMaterial[Kind], signal: AbortSignal, diagnostic: OpeningDiagnostic) =>
      Promise<Session & SessionPath[Kind]>
  }
}

const openingTimeout = 75_000
const classicPriorityWindow = 300
const isTerminalFailure = (error: unknown) =>
  ["RSD_PERMISSION_DENIED", "SCRIPT_API_ACCESS_DENIED", "ERR_PRO_REQUIRED", "RSD_TRANSPORT_CLOSED", "RSD_PAIRING_CANCELED", "AbortError"]
    .includes(String(diagnosticCode(error)))

const sameRemotePairing = (incoming: StoredPairing, current: StoredPairing | undefined) =>
  !!current && current.identifier === incoming.identifier && current.privateKey === incoming.privateKey &&
  current.altIrk === incoming.altIrk
const samePairing = (incoming: StoredPairing, current: StoredPairing | undefined) =>
  sameRemotePairing(incoming, current) && current?.classic === incoming.classic

export const createRsdConnection = <Service extends RsdService,>(
  readServices: ReadServices, workerOptions: () => Record<string, string>,
) => {
  let session: Session | undefined
  let opening: Opening | undefined
  let closing: Promise<void> | undefined
  let reconfiguration: { controller: AbortController; finished: Promise<void> } | undefined
  let stopping = false
  let reconnecting = false
  let installers = 0
  let pairingRevision = 0
  const pairingListeners = new Set<() => void>()
  const serviceListeners = new Set<() => void>()
  const candidateClosures = { classic: new Set<Promise<void>>(), remote: new Set<Promise<void>>() }
  const trackCandidateClosure = (kind: PairingKind, closing: Promise<void>) => {
    const pending = candidateClosures[kind]
    pending.add(closing)
    void closing.finally(() => pending.delete(closing)).catch(() => {})
    return closing
  }
  const drainCandidates = async (pending: Set<Promise<void>>) => {
    while (pending.size) await Promise.allSettled([...pending])
  }
  const closeCandidates = () => Promise.all(Object.values(candidateClosures).map(drainCandidates))

  const isRsdSupported = () => !isMacHost() && supportsRsdWorker()
  const getRsdPairingRevision = () => pairingRevision
  const getRsdConnectionKind = () => session?.worker.alive ? session.kind : undefined
  const subscribe = (listeners: Set<() => void>, listener: () => void) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }

  const setSession = (next?: Session) => {
    if (next === session) return
    session = next
    serviceListeners.forEach(listener => listener())
  }

  const reusableSession = () => {
    const active = session
    if (!active?.worker.alive) return
    if (active.path.kind !== "direct") return active
    const { host, loopbackInterface } = active.path
    if (directPaths().some(path => path.host === host && path.loopbackInterface === loopbackInterface)) return active
    trackCandidateClosure(active.kind, active.worker.close())
    reconnecting = true
    console.warn("[RSD tunnel]", "disconnected", { kind: active.kind, code: "RSD_DIRECT_BINDING_CHANGED" })
    setSession()
  }

  const readWorkerServices = async (
    worker: RsdWorker, signal: AbortSignal, diagnostic: OpeningDiagnostic, kind: PairingKind,
    onCleanup?: (closing: Promise<void>) => void,
  ) => {
    try {
      diagnostic.phase = "rsd-discovery"
      const connection = await worker.connect({ operation: "discovery" }, 12_000, signal)
      const services = await readServices(connection, signal, pairingPaths[kind]).finally(() => connection.close())
      await worker.register(services, signal)
      signal.throwIfAborted()
      return services
    } catch (error) {
      const closing = trackCandidateClosure(kind, worker.close())
      onCleanup?.(closing)
      throw error
    }
  }

  const openClassicDirect = async (
    classic: string, signal: AbortSignal, diagnostic: OpeningDiagnostic,
  ) => {
    const paths = directPaths()
    let failure: unknown = new Error("RSD_PAIRING_UNREACHABLE")
    while (paths.length) {
      signal.throwIfAborted()
      diagnostic.attempts++
      diagnostic.directCandidate = undefined
      const path = directCandidatePath(paths)
      let cleanup: Promise<void> | undefined
      try {
        diagnostic.phase = "classic-session"
        const worker = await RsdWorker.openClassic(classic, path, signal, workerOptions())
        diagnostic.directCandidate = worker.directCandidate
        const services = await readWorkerServices(worker, signal, diagnostic, "classic", closing => { cleanup = closing })
        return { worker, services, kind: "classic" as const, path: selectedDirectPath(path, worker.directCandidate) }
      } catch (error) {
        if (diagnosticCode(error) === "RSD_PAIRING_REJECTED" || isTerminalFailure(error))
          throw error
        signal.throwIfAborted()
        const cause = (error as { cause?: unknown })?.cause
        const detail = cause instanceof ConnectionDiagnostic ? cause : undefined
        const selected = diagnostic.directCandidate ?? detail?.context.directCandidate
        if (selected === undefined) throw error
        paths.splice(selected, 1)
        failure = error
        if (paths.length) await cleanup?.catch(() => {})
      }
    }
    throw failure
  }

  const openRemoteWireless = async (
    record: PairingCredentials, signal: AbortSignal, diagnostic: OpeningDiagnostic,
  ) => {
    const { channel, target, attempts } = await findPairedChannel(record, readPairingTarget(), signal)
    diagnostic.attempts = attempts
    try {
      signal.throwIfAborted()
      diagnostic.phase = "tunnel-request"
      const { port, key } = await bounded(channel.openTunnel(), 15_000, signal)
      diagnostic.phase = "worker-bootstrap"
      const path = wirelessPath(target.host)
      const worker = await RsdWorker.open(path, port, key, signal, workerOptions())
      const services = await readWorkerServices(worker, signal, diagnostic, "remote")
      return { worker, services, kind: "remote" as const, path, target }
    } finally {
      trackCandidateClosure("remote", channel.close())
    }
  }

  const pairingAdapters: PairingAdapters = {
    classic: { timeout: 20_000, material: record => record.classic, open: openClassicDirect },
    remote: {
      timeout: 70_000,
      material: ({ identifier, privateKey, altIrk }) => identifier === undefined ? undefined
        : { identifier, privateKey, ...(altIrk && { altIrk }) },
      open: openRemoteWireless,
    },
  }

  const openCandidate = <Kind extends PairingKind,>(
    kind: Kind, record: StoredPairing, signal: AbortSignal,
    onFailure: (outcome: CandidateResult) => void,
  ) => {
    const adapter = pairingAdapters[kind]
    const material = adapter.material(record)
    if (material === undefined) return []
    const diagnostic: OpeningDiagnostic = { phase: "discovery", attempts: 0, kind, path: pairingPaths[kind] }
    const controller = new AbortController()
    const cancel = () => controller.abort(signal.reason)
    signal.addEventListener("abort", cancel)
    if (signal.aborted) cancel()
    const timer = setTimeout(() => controller.abort(new Error("RSD_TRANSPORT_TIMEOUT")), adapter.timeout)
    const start = async () => {
      const pending = candidateClosures[kind]
      if (pending.size) await bounded(drainCandidates(pending), undefined, controller.signal)
      controller.signal.throwIfAborted()
      return adapter.open(material, controller.signal, diagnostic)
    }
    const result: Promise<CandidateResult> = start().then(next => {
      if (controller.signal.aborted) {
        trackCandidateClosure(kind, next.worker.close())
        throw controller.signal.reason
      }
      return next
    }).then(next => ({ session: next, diagnostic }), error => {
      const outcome = { error, diagnostic }
      if (!controller.signal.aborted || diagnosticCode(error) !== diagnosticCode(controller.signal.reason)) onFailure(outcome)
      return outcome
    }).finally(() => {
      clearTimeout(timer)
      signal.removeEventListener("abort", cancel)
    })
    return [{ controller, result, diagnostic, kind }]
  }

  const openSession = async (
    record: StoredPairing, signal: AbortSignal, diagnostic: OpeningDiagnostic,
    onFailure?: (error: unknown) => void,
  ) => {
    signal.throwIfAborted()
    let terminalFailure: CandidateResult | undefined
    const candidates = (Object.keys(pairingPaths) as PairingKind[]).flatMap(kind => openCandidate(kind, record, signal, outcome => {
      if (isTerminalFailure(outcome.error)) {
        terminalFailure = outcome
        Object.assign(diagnostic, outcome.diagnostic)
      }
      onFailure?.(outcome.error)
    }))
    const pending = new Set(candidates.map(candidate => candidate.result))
    const classic = candidates.find(candidate => candidate.diagnostic.kind === "classic")
    let selected: CandidateResult | undefined
    let failure: unknown = new Error("RSD_UNPAIRED")
    const checkFailure = (outcome: CandidateResult) => {
      Object.assign(diagnostic, outcome.diagnostic)
      if (isTerminalFailure(outcome.error)) throw outcome.error
      failure = outcome.error
    }
    const preferClassic = async (outcome: CandidateResult) => {
      if (outcome.session?.kind !== "remote" || !classic || !pending.has(classic.result)) return outcome
      const preferred = await bounded(Promise.race([
        classic.result,
        outcome.session.worker.closed.then(() => undefined),
      ]), classicPriorityWindow, signal).catch(error => {
        signal.throwIfAborted()
        if (diagnosticCode(error) !== "RSD_TRANSPORT_TIMEOUT") throw error
      })
      signal.throwIfAborted()
      if (preferred) pending.delete(classic.result)
      if (preferred && !preferred.session) checkFailure(preferred)
      return preferred?.session?.worker.alive ? preferred : outcome
    }
    try {
      while (pending.size) {
        let outcome = await bounded(Promise.race(pending), undefined, signal)
        for (const candidate of candidates) {
          if (candidate.diagnostic === outcome.diagnostic) pending.delete(candidate.result)
        }
        signal.throwIfAborted()
        if (terminalFailure) checkFailure(terminalFailure)
        if (!outcome.session) {
          checkFailure(outcome)
          continue
        }
        outcome = await preferClassic(outcome)
        if (terminalFailure) checkFailure(terminalFailure)
        if (!outcome.session?.worker.alive) {
          failure = new Error("RSD_TRANSPORT_WORKER_EXITED")
          continue
        }
        Object.assign(diagnostic, outcome.diagnostic)
        selected = outcome
        return outcome.session
      }
      throw failure
    } finally {
      for (const candidate of candidates) {
        if (candidate.diagnostic === selected?.diagnostic) continue
        candidate.controller.abort(new Error("RSD_TRANSPORT_CLOSED"))
        trackCandidateClosure(candidate.kind, candidate.result.then(outcome => outcome.session?.worker.close()))
      }
    }
  }

  const beginOpening = (): Opening => {
    const record = readPairing()
    if (!record) throw new Error("RSD_UNPAIRED")
    const controller = new AbortController()
    const startedAt = Date.now()
    const reconnect = reconnecting || session !== undefined
    const diagnostic: OpeningDiagnostic = { phase: "discovery", attempts: 0 }
    let pairingRefusal: unknown
    const reportFailure = (error: unknown) => {
      if (diagnosticCode(error) === "RSD_PAIRING_REJECTED") pairingRefusal = error
      if (isTerminalFailure(error)) controller.abort(error)
    }
    const deadline = setTimeout(() => controller.abort(new Error("RSD_TRANSPORT_TIMEOUT")), openingTimeout)
    const result = openSession(record, controller.signal, diagnostic, reportFailure).then(next => {
      if (controller.signal.aborted) {
        trackCandidateClosure(next.kind, next.worker.close())
        throw controller.signal.reason
      }
      if (next.target && !samePairingTarget(readPairingTarget(), next.target)) savePairingTarget(next.target)
      setSession(next)
      reconnecting = false
      const connectedAt = Date.now()
      console.log("[RSD tunnel]", reconnect ? "reconnected" : "connected", {
        kind: next.kind, path: next.path.kind, attempts: diagnostic.attempts, elapsedMs: Math.max(0, connectedAt - startedAt),
        ...(diagnostic.directCandidate !== undefined && { directCandidate: diagnostic.directCandidate }),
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
    }).catch(failure => {
      const error = isTerminalFailure(failure) ? failure : pairingRefusal ?? failure
      const code = diagnosticCode(error)
      if (diagnosticCode(controller.signal.reason) === "RSD_TRANSPORT_CLOSED") throw error
      const phase = code === "RSD_PERMISSION_DENIED" ? "permissions" : diagnostic.phase
      console.warn("[RSD tunnel]", reconnect ? "reconnect-failed" : "connect-failed",
        { kind: diagnostic.kind, path: diagnostic.path, ...connectionFailureDetails(error, phase, startedAt, diagnostic.attempts) })
      throw error
    }).finally(() => {
      clearTimeout(deadline)
      if (opening?.controller === controller) opening = undefined
    }).then(next => {
      if (!controller.signal.aborted) return next
      if (session === next) setSession()
      trackCandidateClosure(next.kind, next.worker.close())
      throw controller.signal.reason
    })
    return { controller, result, waiters: new Set<object>(), refusal: () => pairingRefusal }
  }

  const getSession = async (signal?: AbortSignal, reuseOnly = false): Promise<Session> => {
    signal?.throwIfAborted()
    if (stopping) throw new Error("RSD_TRANSPORT_CLOSED")
    const active = reusableSession()
    if (active) return active
    if (reconfiguration) throw new Error("RSD_SETTINGS_BUSY")
    if (!isRsdSupported()) throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE")
    if (reuseOnly) throw new Error("RSD_TRANSPORT_NOT_CONNECTED")
    if (opening?.controller.signal.aborted) {
      await bounded(opening.result.catch(() => {}), openingTimeout, signal)
      return getSession(signal, reuseOnly)
    }
    const pending = opening ??= beginOpening()
    const waiter = {}
    const cancel = () => {
      pending.waiters.delete(waiter)
      if (!pending.waiters.size) pending.controller.abort(signal?.reason)
    }
    pending.waiters.add(waiter)
    signal?.addEventListener("abort", cancel)
    if (signal?.aborted) cancel()
    try {
      return await bounded(pending.result, openingTimeout, signal)
    } catch (error) {
      if (diagnosticCode(error) === "RSD_TRANSPORT_TIMEOUT") throw pending.refusal() ?? error
      throw error
    } finally {
      signal?.removeEventListener("abort", cancel)
      pending.waiters.delete(waiter)
    }
  }

  const closeSession = () => {
    if (closing) return closing
    const pending = opening
    const current = session
    const result = closing = Promise.resolve().then(async () => {
      await Promise.allSettled([pending?.result, current?.worker.close()])
      await closeCandidates()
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
    await closeCandidates()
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

  const invalidatePairing = async (kind?: PairingKind) => {
    pairingRevision++
    if (!kind || opening || session?.kind === kind) await closeSession()
  }

  const resetRsd = (reset: () => Promise<void>) => reconfigurePairing(async () => {
    await invalidatePairing()
    await reset()
  })

  const verifyPairing = async (record: StoredPairing, signal: AbortSignal) => {
    if (record.classic) {
      const verified = await openSession({ classic: record.classic }, signal, { phase: "classic-session", attempts: 0 })
      await verified.worker.close()
    }
    if (record.identifier === undefined) return
    const { channel, target } = await findPairingEnrollmentChannel(record, signal)
    await channel.close()
    return target
  }

  const validatePairing = async (record: StoredPairing, signal: AbortSignal) => {
    const current = readPairing()
    const merged = record.identifier === undefined ? { ...current, ...record }
      : { ...record, ...(current?.classic && !record.classic && { classic: current.classic }) }
    const unchanged = samePairing(merged, current)
    const target = await verifyPairing(record, signal)
    signal.throwIfAborted()
    const previousTarget = target && readPairingTarget()
    const nextTarget = target && !samePairingTarget(previousTarget, target) ? target : undefined
    if (nextTarget && !savePairingTarget(nextTarget)) throw new Error("RSD_PAIRING_STORE_FAILED")
    if (unchanged) return
    try {
      savePairing(merged)
    } catch (error) {
      if (nextTarget && !(previousTarget ? savePairingTarget(previousTarget) : clearPairingTarget()))
        throw new Error("RSD_PAIRING_STORE_FAILED", { cause: error })
      throw error
    }
    if (!target && !sameRemotePairing(merged, current)) clearPairingTarget()
    await invalidatePairing()
  }

  const hasServices = (current: Session | undefined, names: readonly string[]) =>
    !!current?.worker.alive && names.every(name => Object.hasOwn(current.services, name))
  const hasRsdServices = (names: readonly Service[]) => hasServices(session, names)
  const requireRsdServices = async (names: readonly Service[], signal?: AbortSignal, reuseOnly = false) => {
    const active = await getSession(signal, reuseOnly)
    signal?.throwIfAborted()
    if (!hasServices(active, names)) throw new Error("RSD_SERVICE_UNAVAILABLE")
    return active
  }
  const openRSDService = async (
    service: Service, signal?: AbortSignal, { timeout = 10_000, reuseOnly = false } = {},
  ) => {
    const active = await requireRsdServices([service], signal, reuseOnly)
    const channel = await active.worker.connect({ operation: "service", service }, timeout, signal)
    return { ...channel, isCurrent: () => session === active && reusableSession() === active }
  }

  return {
    closeRsd, getRsdConnectionKind, getRsdPairingRevision, hasRsdServices, invalidatePairing, isRsdSupported,
    onRsdPairingChanged: (listener: () => void) => subscribe(pairingListeners, listener),
    onRsdServicesChanged: (listener: () => void) => subscribe(serviceListeners, listener),
    openRSDService, reconfigurePairing, requireRsdServices, reserveRsdInstall, resetRsd, validatePairing,
  }
}
