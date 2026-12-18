import { timingSafeEqual } from "node:crypto"
import { isIP } from "node:net"
import type { AbortSignal } from "scripting"
import { ConnectionDiagnostic } from "../../../../utils/connectionDiagnostics"
import { PairingChannel, type PairingCredentials } from "./wire"
import { bounded } from "../stream"
import { connectTCP } from "../tcp"

export type PairingTarget = { host: string; port: number }
export const samePairingTarget = (cached: PairingTarget | undefined, target: PairingTarget) =>
  cached?.host === target.host && cached.port === target.port

const peerAddress = "10.7.0.1"
const alternatePeerAddress = "10.7.0.2"
const serviceType = "_remotepairing._tcp"
const rangeStart = 49152
const rangeEnd = 51200
const scanBatchSize = 32
const scanBatchTimeout = 800
const scanConnectTimeout = 200
const cachedAttempts = 3
const cachedAttemptTimeout = 1500
const alternateConnectTimeout = 350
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
  return new Promise<{ addresses: string[]; port: number } | undefined>(resolve => {
    let browser: BonjourBrowser | undefined
    let stopped = false
    const resolving = new Set<string>()
    const finish = (result?: { addresses: string[]; port: number }) => {
      if (stopped) return
      stopped = true
      clearTimeout(timer)
      signal.removeEventListener("abort", cancel)
      browser?.stop()
      key.fill(0)
      resolve(result)
    }
    const cancel = () => finish()
    const timer = setTimeout(cancel, 5000)
    signal.addEventListener("abort", cancel)
    if (signal.aborted) return cancel()
    try {
      browser = Bonjour.browse({
        type: serviceType, includePeerToPeer: true, onError: cancel,
        onFound: service => {
          if (stopped || resolving.has(service.name) || resolving.size >= 16) return
          resolving.add(service.name)
          void Bonjour.resolve(service, { timeout: 3000, includePeerToPeer: true }).then(advertisement => {
            if (stopped) return
            const { port, txtRecord, addresses } = advertisement
            const tag = txtRecord.authTag && Buffer.from(decoder.decode(txtRecord.authTag), "base64")
            if (tag?.length !== 6 || !isPairingTarget({ host: peerAddress, port })) return
            const identity = txtRecord.identifier ? decoder.decode(txtRecord.identifier) : service.name
            if (!timingSafeEqual(tag, authenticationTag(key, identity))) return
            const hosts = (addresses ?? []).map(entry => entry.address)
              .filter(host => isPairingTarget({ host, port }))
            finish({ addresses: [...new Set(hosts)], port })
          }).catch(() => {})
        },
      })
      if (stopped) browser.stop()
    } catch {
      finish()
    }
  })
}

const verificationSteps = { tcp: 0, probe: 1, verification: 2 }
type VerificationStep = keyof typeof verificationSteps
type DiscoverySource = "cache" | "bonjour" | "scan"
type PairingCandidate = { channel: PairingChannel; target: PairingTarget }
type DiscoveryFailure = (step: VerificationStep, error: unknown) => void
type ProbeOptions = {
  connectTimeout?: number
  deadline?: number
  verifyAfterConnect?: () => Promise<boolean>
}

const remaining = (deadline: number | undefined, limit: number) =>
  deadline === undefined ? limit : Math.max(1, Math.min(limit, deadline - Date.now()))

const probeTarget = async (
  target: PairingTarget, signal: AbortSignal, onFailure: DiscoveryFailure,
  { connectTimeout = 4000, deadline, verifyAfterConnect }: ProbeOptions = {},
) => {
  let channel: PairingChannel | undefined
  let step: VerificationStep = "tcp"
  try {
    channel = new PairingChannel(await connectTCP(target.host, target.port, remaining(deadline, connectTimeout), signal))
    if (verifyAfterConnect && !(await verifyAfterConnect())) {
      await channel.close()
      return
    }
    step = "probe"
    await bounded(channel.probe(), remaining(deadline, 6000), signal)
    signal.throwIfAborted()
    return { channel, target }
  } catch (error) {
    await channel?.close()
    onFailure(step, error)
    signal.throwIfAborted()
  }
}

const validateCandidate = async (
  record: PairingCredentials, candidate: PairingCandidate, signal: AbortSignal, onFailure: DiscoveryFailure,
  deadline?: number,
) => {
  try {
    signal.throwIfAborted()
    await bounded(candidate.channel.validate(record), remaining(deadline, 20_000), signal)
    signal.throwIfAborted()
    return candidate
  } catch (error) {
    await candidate.channel.close()
    onFailure("verification", error)
    signal.throwIfAborted()
    if ((error as Error)?.message === "RSD_PAIRING_REJECTED") throw error
  }
}

const verifyTarget = async (
  record: PairingCredentials, target: PairingTarget, signal: AbortSignal, onFailure: DiscoveryFailure,
  options?: ProbeOptions,
) => {
  const candidate = await probeTarget(target, signal, onFailure, options)
  if (candidate) return validateCandidate(record, candidate, signal, onFailure, options?.deadline)
}

export const findAlternatePairedChannel = (
  record: PairingCredentials, primary: PairingTarget, signal: AbortSignal, verifyAfterConnect: () => Promise<boolean>,
) => {
  if (primary.host !== peerAddress) return
  return verifyTarget(record, { host: alternatePeerAddress, port: primary.port }, signal,
    (step, error) => {
      signal.throwIfAborted()
      throw new Error("RSD_TRANSPORT_ROUTE_UNAVAILABLE", { cause: new ConnectionDiagnostic(step, error) })
    }, { deadline: Date.now() + 1200, connectTimeout: alternateConnectTimeout, verifyAfterConnect })
}

const scanPairedPeer = async (
  probe: (target: PairingTarget, deadline: number) => ReturnType<typeof probeTarget>,
  validate: (candidate: PairingCandidate) => ReturnType<typeof validateCandidate>,
  signal: AbortSignal,
) => {
  for (let start = rangeStart; start <= rangeEnd;) {
    signal.throwIfAborted()
    const firstPort = start === rangeStart
    const count = firstPort ? 1 : Math.min(scanBatchSize, rangeEnd - start + 1)
    const deadline = Date.now() + (firstPort ? cachedAttemptTimeout : scanBatchTimeout)
    const probes = await Promise.allSettled(Array.from({ length: count },
      (_, index) => probe({ host: peerAddress, port: start + index }, deadline)))
    try {
      signal.throwIfAborted()
      for (const result of probes) {
        if (result.status === "rejected") throw result.reason
        const candidate = result.value
        if (!candidate) continue
        result.value = undefined
        const found = await validate(candidate)
        if (found) return found
      }
    } finally {
      await Promise.allSettled(probes.map(result =>
        result.status === "fulfilled" ? result.value?.channel.close() : undefined))
    }
    start += count
  }
}

export const findPairedChannel = async (
  record: PairingCredentials, cached: PairingTarget | undefined, signal: AbortSignal,
) => {
  let attempts = 0
  let source: DiscoverySource = cached ? "cache" : "bonjour"
  let failure: { step: VerificationStep; error: unknown; source: DiscoverySource } | undefined
  const reportFailure: DiscoveryFailure = (step, error) => {
    if (failure && verificationSteps[step] < verificationSteps[failure.step]) return
    if ((failure?.error as Error)?.message === "RSD_PAIRING_REJECTED" &&
        (error as Error)?.message !== "RSD_PAIRING_REJECTED") return
    failure = { step, error, source }
  }
  const verify = (target: PairingTarget, timeout?: number) => {
    attempts++
    const deadline = timeout === undefined ? undefined : Date.now() + timeout
    return verifyTarget(record, target, signal, reportFailure, { deadline })
  }
  let cachedRejection: unknown
  try {
    for (let attempt = 1; cached && !cachedRejection && attempt <= cachedAttempts; attempt++) {
      const found = await verify(cached, cachedAttemptTimeout).catch(error => {
        signal.throwIfAborted()
        cachedRejection = error
      })
      if (found) return { ...found, attempts }
    }

    signal.throwIfAborted()
    source = "bonjour"
    const advertisement = await matchAdvertisement(record.altIrk, signal)
    signal.throwIfAborted()
    const announced = advertisement
      ? [...new Set([peerAddress, ...advertisement.addresses])].map(host => ({ host, port: advertisement.port })) : []
    for (const target of announced) {
      if (cachedRejection && samePairingTarget(cached, target)) continue
      const found = await verify(target)
      if (found) return { ...found, attempts }
    }

    if (cached) throw cachedRejection ?? new Error("RSD_PAIRING_UNREACHABLE")
    source = "scan"
    const found = await scanPairedPeer((target, deadline) => {
      attempts++
      return probeTarget(target, signal, reportFailure, { deadline, connectTimeout: scanConnectTimeout })
    }, candidate => validateCandidate(record, candidate, signal, reportFailure), signal)
    if (found) return { ...found, attempts }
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
