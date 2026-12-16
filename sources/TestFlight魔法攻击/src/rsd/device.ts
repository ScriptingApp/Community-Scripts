import { isIP } from "node:net"
import { REFLECTION_HOST, PAIRING_PORT_KEY, pairingPorts, validPairingPort } from "./config"
import { loadPairing, savePairing, deletePairing, type PairingRecord } from "./core/pairing"
import { createHostIdentity, pairThisDevice, type PairingHostIdentity } from "./core/pair_setup"
import { RemotePairingClient, RpPairingSocket } from "./core/rppairing"
import { connectTCP } from "./core/tcp"
import { discoverPairingService } from "./core/bonjour"
import { bounded, closeQuietly as quiet, closeWithoutWaiting } from "./lifecycle"
import type { ByteStream } from "./core/stream"

export type Log = (message: string) => void
export type Stop = () => boolean
type Endpoint = { host: string; port: number }
type VerifiedClient = { client: RemotePairingClient; host: string }
type VerificationState = { tried: Set<string>; last: unknown }

const check = (stop: Stop): void => {
  if (stop()) throw new Error("操作已取消")
}

const connectPairingClient = async (endpoint: Endpoint, stop: Stop, state: VerificationState): Promise<RemotePairingClient | null> => {
  let stream: ByteStream | null = null
  let client: RemotePairingClient | null = null
  try {
    stream = await bounded(connectTCP(endpoint.host, endpoint.port, 4000), stop, quiet)
    client = new RemotePairingClient(new RpPairingSocket(stream))
    await bounded(client.attemptPairVerify(), stop)
    return client
  } catch (error: unknown) {
    await quiet(client ?? stream)
    check(stop)
    state.last = error
    return null
  }
}

const validateClient = async (client: RemotePairingClient, record: PairingRecord, port: number, log: Log, stop: Stop): Promise<RemotePairingClient> => {
  try {
    await bounded(client.validatePairing(record), stop)
    check(stop)
    Storage.set(PAIRING_PORT_KEY, port)
    log("配对验证通过")
    return client
  } catch (error: unknown) {
    await quiet(client)
    throw error // 认证失败不循环重试，也不偷偷覆盖记录。
  }
}

const attemptVerified = async (endpoint: Endpoint, record: PairingRecord, log: Log, stop: Stop, state: VerificationState): Promise<VerifiedClient | null> => {
  const key = `${endpoint.host}/${endpoint.port}`
  if (state.tried.has(key) || !validPairingPort(endpoint.port)) return null
  state.tried.add(key)
  check(stop)
  const client = await connectPairingClient(endpoint, stop, state)
  if (!client) return null
  await validateClient(client, record, endpoint.port, log, stop)
  return { client, host: endpoint.host }
}

const verified = async (record: PairingRecord, log: Log, stop: Stop): Promise<VerifiedClient> => {
  check(stop)
  const state: VerificationState = { tried: new Set<string>(), last: new Error("配对入口不可达") }
  for (const port of pairingPorts(Storage.get<unknown>(PAIRING_PORT_KEY))) {
    const connection = await attemptVerified({ host: REFLECTION_HOST, port }, record, log, stop, state)
    if (connection) return connection
  }
  // discoverPairingService 已按当前记录的 IRK 校验广播；只回退到该广播的数字地址。
  const found = await bounded(discoverPairingService(record.altIrk, 3000), stop)
  check(stop)
  if (found && validPairingPort(found.port)) {
    const hosts = new Set([REFLECTION_HOST])
    if (Array.isArray(found.addresses)) for (const host of found.addresses) {
      if (typeof host !== "string" || host.includes("%") || !isIP(host) || host === "0.0.0.0" || host === "::") continue
      hosts.add(host)
      if (hosts.size >= 9) break
    }
    for (const host of hosts) {
      const connection = await attemptVerified({ host, port: found.port }, record, log, stop, state)
      if (connection) return connection
    }
  }
  throw state.last
}

export type PairingInfo = { state: "missing" | "valid" | "invalid"; name: string | null }

export const pairingInfo = (): PairingInfo => {
  let record: PairingRecord | null = null
  try {
    record = loadPairing()
    if (!record) return { state: "missing", name: null }
    return { state: "valid", name: record.deviceName || "本机" }
  } catch {
    return { state: "invalid", name: null }
  } finally { record?.privateKey.fill(0) }
}

export const verifyAndSavePairing = async (record: PairingRecord, log: Log, stop: Stop): Promise<void> => {
  let client: RemotePairingClient | null = null
  try {
    check(stop)
    log("正在验证导入的配对记录")
    client = (await verified(record, log, stop)).client
    check(stop)
    savePairing(record)
    log("配对已完成，导入记录验证通过")
  } finally {
    record.privateKey.fill(0)
    record.altIrk.fill(0)
    record.hostAltIrk?.fill(0)
    await quiet(client)
  }
}

export const removePairing = (): void => {
  deletePairing()
  Storage.remove(PAIRING_PORT_KEY)
}

export const pair = async (log: Log, stop: Stop): Promise<void> => {
  let host: PairingHostIdentity | null = null
  let record: PairingRecord | null = null
  let client: RemotePairingClient | null = null
  try {
    check(stop)
    host = await createHostIdentity()
    check(stop)
    log("请在系统设置的开发者配对页面选择 TestFlight Relay 并确认，无需输入码")
    record = await pairThisDevice(host, "000000", { pinless: true, onStatus: log, shouldStop: stop })
    check(stop)
    client = (await verified(record, log, stop)).client
    check(stop)
    savePairing(record)
    log("无码配对完成")
  } finally {
    host?.privateKey.fill(0)
    host?.hostAltIRK.fill(0)
    record?.privateKey.fill(0)
    record?.altIrk.fill(0)
    record?.hostAltIrk?.fill(0)
    await quiet(client)
  }
}

const openTunnel = async (client: RemotePairingClient, host: string, port: number, log: Log, stop: Stop): Promise<VPNRSDTunnel> => {
  const psk: Uint8Array = client.preSharedKey.slice()
  try {
    log("建立 RSD 通道")
    return await bounded(VPN.localDevVPN.openRSDTunnel({ host, port, preSharedKey: psk, timeout: 15000 }), stop, quiet)
  } catch (error: unknown) {
    await VPN.localDevVPN.cancelRSDTunnelOpening().catch((): void => {})
    throw error
  } finally {
    psk.fill(0)
  }
}

export const withTunnel = async <T,>(log: Log, stop: Stop, use: (tunnel: VPNRSDTunnel) => Promise<T>, waitForCleanup: boolean = true): Promise<T> => {
  const record: PairingRecord | null = loadPairing()
  if (!record) throw new Error("请先完成无码配对")
  let client: RemotePairingClient | null = null
  let tunnel: VPNRSDTunnel | null = null
  try {
    const connection = await verified(record, log, stop)
    client = connection.client
    check(stop)
    const port: number = await bounded(client.createTcpListener({ peerConnectionsInfo: false }), stop)
    tunnel = await openTunnel(client, connection.host, port, log, stop)
    check(stop)
    return await use(tunnel)
  } finally {
    record.privateKey.fill(0)
    if (waitForCleanup) await Promise.all([quiet(tunnel), quiet(client)])
    else {
      closeWithoutWaiting(tunnel)
      closeWithoutWaiting(client)
    }
  }
}
