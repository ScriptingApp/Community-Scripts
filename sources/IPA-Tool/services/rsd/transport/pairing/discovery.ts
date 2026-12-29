import { timingSafeEqual } from "node:crypto"
import { isIP } from "node:net"
import type { AbortSignal } from "scripting"
import { ConnectionDiagnostic, diagnosticCode } from "../../../../utils/connectionDiagnostics"
import { PairingChannel, type PairingCredentials } from "./wire"
import { bounded } from "../stream"
import { connectTCP } from "../tcp"
import { connectAlternateTCP, vpnLoopback, vpnPath, wirelessPath } from "../paths/wireless"
import type { WirelessPath } from "../paths/types"
import type { RSDConnection } from "../connection"

export type PairingTarget = { host: string; port: number }
export const samePairingTarget = (cached: PairingTarget | undefined, target: PairingTarget) =>
  cached?.host === target.host && cached.port === target.port

const serviceType = "_remotepairing._tcp"
const cachedAttemptTimeout = 1500
const scanBatchSize = 64
const scanConnectTimeout = 200
const scanProbeTimeout = 500
const permissionErrors = new Set<string | number>(["SCRIPT_API_ACCESS_DENIED", "RSD_PERMISSION_DENIED", "ERR_PRO_REQUIRED"])
const encoder = new TextEncoder()
const decoder = new TextDecoder()
const mask = (1n << 64n) - 1n
const rotate = (value: bigint, bits: bigint) => ((value << bits) | (value >> (64n - bits))) & mask
const littleEndian = (bytes: Uint8Array) => bytes.reduceRight((value, byte) => value * 256n + BigInt(byte), 0n)

export const authenticationTag = (irk: Uint8Array, identifier: string) => {
  const identity = encoder.encode(identifier)
  if (identity.length > 255) throw new Error("RSD_PAIRING_IDENTITY")
  const first = littleEndian(irk.subarray(0, 8))
  const second = littleEndian(irk.subarray(8))
  let stateA = 0x736f6d6570736575n ^ first, stateB = 0x646f72616e646f6dn ^ second
  let stateC = 0x6c7967656e657261n ^ first, stateD = 0x7465646279746573n ^ second
  const round = () => {
    stateA = (stateA + stateB) & mask; stateB = rotate(stateB, 13n) ^ stateA; stateA = rotate(stateA, 32n)
    stateC = (stateC + stateD) & mask; stateD = rotate(stateD, 16n) ^ stateC
    stateA = (stateA + stateD) & mask; stateD = rotate(stateD, 21n) ^ stateA
    stateC = (stateC + stateB) & mask; stateB = rotate(stateB, 17n) ^ stateC; stateC = rotate(stateC, 32n)
  }
  const absorb = (value: bigint) => { stateD ^= value; round(); round(); stateA ^= value }
  let offset = 0
  for (; offset + 8 <= identity.length; offset += 8) absorb(littleEndian(identity.subarray(offset, offset + 8)))
  absorb((BigInt(identity.length) << 56n) | littleEndian(identity.subarray(offset)))
  stateC ^= 255n
  round(); round(); round(); round()
  const result = stateA ^ stateB ^ stateC ^ stateD
  return Uint8Array.from([5, 4, 3, 2, 1, 0], index => Number((result >> BigInt(index * 8)) & 255n))
}

export const isPairingTarget = (value: unknown): value is PairingTarget => {
  const target = value as Partial<PairingTarget> | null
  return !!target && typeof target === "object" && Object.keys(target).length === 2 &&
    Object.hasOwn(target, "host") && Object.hasOwn(target, "port") &&
    typeof target.host === "string" && !target.host.includes("%") && !!isIP(target.host) &&
    typeof target.port === "number" && Number.isInteger(target.port) && target.port > 0 && target.port <= 65535
}

const matchAdvertisement = (irk: string | undefined, signal: AbortSignal) => {
  if (!irk || typeof Bonjour === "undefined" ||
      !Bonjour.supportedServiceTypes?.some(type => type.toLowerCase().replace(/\.$/, "") === serviceType))
    return Promise.resolve(undefined)
  const key = new Uint8Array(Buffer.from(irk, "hex"))
  return new Promise<{ port: number } | undefined>((resolve, reject) => {
    let browser: BonjourBrowser | undefined
    let stopped = false
    const resolving = new Set<string>()
    const pending = new Map<string, BonjourService>()
    const finish = (result?: { port: number }, error?: unknown) => {
      if (stopped) return
      stopped = true
      pending.clear()
      clearTimeout(timer)
      signal.removeEventListener("abort", cancel)
      browser?.stop()
      key.fill(0)
      if (error) reject(error)
      else resolve(result)
    }
    const failed = (error?: unknown, stop = false) => {
      const denied = permissionErrors.has(diagnosticCode(error))
      if (denied || stop) finish(undefined, denied ? new Error("RSD_PERMISSION_DENIED", { cause: error }) : undefined)
    }
    const cancel = () => finish()
    const timer = setTimeout(cancel, 5000)
    const resolveNext = () => {
      if (stopped || resolving.size >= 8) return
      const next = pending.entries().next().value
      if (!next) return
      const [name, service] = next
      pending.delete(name)
      resolving.add(name)
      void Promise.try(() => Bonjour.resolve(service, { timeout: 3000, includePeerToPeer: true })).then(advertisement => {
        if (stopped) return
        const { port, txtRecord } = advertisement
        const tag = txtRecord.authTag && Buffer.from(decoder.decode(txtRecord.authTag), "base64")
        if (tag?.length !== 6 || !Number.isInteger(port) || port < 1 || port > 65535) return
        const identity = txtRecord.identifier ? decoder.decode(txtRecord.identifier) : service.name
        if (!timingSafeEqual(tag, authenticationTag(key, identity))) return
        finish({ port })
      }).catch(error => failed(error)).finally(() => {
        resolving.delete(name)
        resolveNext()
      })
    }
    signal.addEventListener("abort", cancel)
    if (signal.aborted) return cancel()
    try {
      browser = Bonjour.browse({
        type: serviceType, includePeerToPeer: true, onError: error => failed(error, true),
        onFound: service => {
          if (stopped || resolving.has(service.name) || pending.has(service.name) || pending.size >= 64) return
          pending.set(service.name, service)
          resolveNext()
        },
      })
      if (stopped) browser.stop()
    } catch (error) {
      failed(error, true)
    }
  })
}

const verificationSteps = { tcp: 0, probe: 1, verification: 2 }
const unreachableRouteCodes = new Set(["ENETDOWN", "ENETUNREACH", "EHOSTUNREACH"])
type VerificationStep = keyof typeof verificationSteps
type DiscoverySource = "cache" | "bonjour" | "scan"
type DiscoveryFailure = (step: VerificationStep, error: unknown) => void
type VerificationOptions = {
  connection?: RSDConnection
  deadline?: number
  probeTimeout?: number
  verifyAfterConnect?: () => Promise<boolean>
}

const remaining = (deadline: number | undefined, limit: number) =>
  deadline === undefined ? limit : Math.max(1, Math.min(limit, deadline - Date.now()))

const verifyTarget = async (
  record: PairingCredentials, target: PairingTarget, signal: AbortSignal, onFailure: DiscoveryFailure,
  { connection, deadline, probeTimeout = 6000, verifyAfterConnect }: VerificationOptions = {},
) => {
  let channel: PairingChannel | undefined
  let step: VerificationStep = "tcp"
  try {
    channel = new PairingChannel(connection ?? await connectTCP(target.host, target.port, remaining(deadline, 4000), signal))
    if (verifyAfterConnect && !(await verifyAfterConnect())) {
      await channel.close()
      return
    }
    step = "probe"
    await bounded(channel.probe(), remaining(deadline, probeTimeout), signal)
    signal.throwIfAborted()
    step = "verification"
    await bounded(channel.validate(record), remaining(deadline, 20_000), signal)
    signal.throwIfAborted()
    return { channel, target }
  } catch (error) {
    await channel?.close()
    onFailure(step, error)
    signal.throwIfAborted()
    if ((error as Error)?.message === "RSD_PAIRING_REJECTED") throw error
  }
}

export const findAlternatePairedChannel = async (
  record: PairingCredentials, primary: PairingTarget, signal: AbortSignal, verifyAfterConnect: () => Promise<boolean>,
  path: WirelessPath = wirelessPath(primary.host),
) => {
  const fail: DiscoveryFailure = (step, error) => {
    signal.throwIfAborted()
    throw new Error("RSD_TRANSPORT_ROUTE_UNAVAILABLE", { cause: new ConnectionDiagnostic(step, error) })
  }
  const alternate = await connectAlternateTCP(path, primary.port, signal)
    .catch(error => fail("tcp", error))
  if (!alternate) return
  return verifyTarget(record, { host: alternate.path.host, port: primary.port }, signal, fail,
    { deadline: Date.now() + 1200, connection: alternate.connection, verifyAfterConnect })
}

export const findPairedChannel = async (
  record: PairingCredentials, cached: PairingTarget | undefined, signal: AbortSignal,
) => {
  let attempts = 0
  let source: DiscoverySource = cached ? "cache" : "bonjour"
  let failure: { step: VerificationStep; error: unknown; source: DiscoverySource } | undefined
  const reportFailure: DiscoveryFailure = (step, error) => {
    if (permissionErrors.has(diagnosticCode(error))) throw new Error("RSD_PERMISSION_DENIED", { cause: error })
    if (failure && verificationSteps[step] < verificationSteps[failure.step]) return
    failure = { step, error, source }
  }
  const verify = (target: PairingTarget, timeout?: number) => {
    attempts++
    const deadline = timeout === undefined ? undefined : Date.now() + timeout
    return verifyTarget(record, target, signal, reportFailure, { deadline })
  }
  try {
    const found = cached ? await verify(cached, cachedAttemptTimeout) : undefined
    if (found) return { ...found, attempts }

    signal.throwIfAborted()
    const { host } = vpnPath()
    if (cached?.host === host && failure?.step === "tcp" &&
        unreachableRouteCodes.has(String(diagnosticCode(failure.error)))) throw new Error("RSD_PAIRING_UNREACHABLE")
    source = "bonjour"
    const advertisement = await matchAdvertisement(record.altIrk, signal)
    signal.throwIfAborted()
    if (!advertisement) throw new Error("RSD_PAIRING_UNREACHABLE")
    const target = { host, port: advertisement.port }
    const paired = samePairingTarget(cached, target) ? undefined : await verify(target)
    if (paired) return { ...paired, attempts }

    throw new Error("RSD_PAIRING_UNREACHABLE")
  } catch (error) {
    const code = (error as Error)?.message
    if (code !== "RSD_PAIRING_UNREACHABLE" && code !== "RSD_PAIRING_REJECTED" && code !== "RSD_TRANSPORT_TIMEOUT")
      throw error
    const phase = code === "RSD_PAIRING_REJECTED" ? "verification" : failure?.step ?? "discovery"
    const reason = code === "RSD_PAIRING_REJECTED" ? error
      : signal.aborted ? "RSD_TRANSPORT_TIMEOUT" : failure?.error ?? "RSD_PAIRING_ENDPOINT_NOT_FOUND"
    throw new Error(code, { cause: new ConnectionDiagnostic(phase, reason, { attempts, source: failure?.source ?? source }) })
  }
}

export const findPairingEnrollmentChannel = async (record: PairingCredentials, signal: AbortSignal) => {
  const { primaryHost: host, pairingPorts: { first, last } } = vpnLoopback
  let attempts = 0
  let source: DiscoverySource = "scan"
  let failure: { step: VerificationStep; error: unknown; source: DiscoverySource } | undefined
  const reportFailure: DiscoveryFailure = (step, error) => {
    const code = diagnosticCode(error)
    if (permissionErrors.has(code)) throw new Error("RSD_PERMISSION_DENIED", { cause: error })
    if (code === "RSD_PAIRING_REJECTED" || step === "tcp" && unreachableRouteCodes.has(String(code)))
      throw new Error(code === "RSD_PAIRING_REJECTED" ? code : "RSD_PAIRING_UNREACHABLE", {
        cause: new ConnectionDiagnostic(step, error, { attempts, source }),
      })
    if (failure && verificationSteps[step] < verificationSteps[failure.step]) return
    failure = { step, error, source }
  }
  const verifyPorts = async (ports: number[]) => {
    signal.throwIfAborted()
    attempts += ports.length
    const results = await Promise.allSettled(ports.map(async port => ({
      port, connection: await connectTCP(host, port, scanConnectTimeout, signal),
    })))
    const connected = results.flatMap(result => result.status === "fulfilled" ? [result.value] : [])
    try {
      signal.throwIfAborted()
      for (const result of results) {
        if (result.status === "rejected") reportFailure("tcp", result.reason)
      }
      for (let next = connected.shift(); next; next = connected.shift()) {
        const { port, connection } = next
        const found = await verifyTarget(record, { host, port }, signal, reportFailure,
          { connection, probeTimeout: scanProbeTimeout })
        if (found) return found
      }
    } finally {
      await Promise.allSettled(connected.map(({ connection }) => connection.close()))
    }
  }

  const preferred = await verifyPorts([first])
  if (preferred) return preferred
  const retryFirst = failure?.step !== "verification" &&
    ["RSD_TRANSPORT_TIMEOUT", "ETIMEDOUT"].includes(String(diagnosticCode(failure?.error)))
  source = "bonjour"
  const advertisement = await matchAdvertisement(record.altIrk, signal)
  signal.throwIfAborted()
  const advertisedTarget = advertisement && (advertisement.port !== first || retryFirst)
    ? { host, port: advertisement.port } : undefined
  attempts += advertisedTarget ? 1 : 0
  const advertised = advertisedTarget && await verifyTarget(record, advertisedTarget, signal, reportFailure)
  if (advertised) return advertised

  source = "scan"
  for (let start = first + 1; start <= last; start += scanBatchSize) {
    const count = Math.min(scanBatchSize, last - start + 1)
    const ports = Array.from({ length: count }, (_, index) => start + index)
      .filter(port => port !== advertisement?.port)
    const found = await verifyPorts(ports)
    if (found) return found
  }
  throw new Error("RSD_PAIRING_UNREACHABLE", {
    cause: new ConnectionDiagnostic(failure?.step ?? "discovery",
      failure?.error ?? "RSD_PAIRING_ENDPOINT_NOT_FOUND", { attempts, source: failure?.source ?? source }),
  })
}
