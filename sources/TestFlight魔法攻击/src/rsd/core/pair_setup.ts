import { createServer, type Server, type Socket } from "node:net"
import { concat, utf8, fromUtf8, toBase64, fromBase64, toArrayBuffer } from "./bytes"
import { hkdfSha512, chachaOpen, chachaSeal, ed25519Sign } from "./crypto_utils"
import { createSRP, equalBytes, type SRPChallenge } from "./srp"
import { encode, decode, type OpackValue } from "./opack"
import { pairingTXT } from "./bonjour"
import { RpPairingSocket } from "./rppairing"
import { wrapSocket } from "./tcp"
import { decodeTLV8, encodeTLV8, TLV8Type as T, type TLV8Entry } from "./tlv8"
import type { PairingRecord } from "./pairing"
export interface PairingHostIdentity {
  identifier: string;
  privateKey: Uint8Array;
  publicKey: Uint8Array;
  hostAltIRK: Uint8Array;
}
export interface PairingOptions {
  pinless?: boolean;
  onStatus?: (status: string) => void;
  shouldStop?: () => boolean;
}
const HOST_NAME: string = "TestFlight Relay"
const SERVICE_TYPE: string = "_remotepairing-pairable-host._tcp"
const PRIVATE_PREFIX: Uint8Array = new Uint8Array([48, 46, 2, 1, 0, 48, 5, 6, 3, 43, 101, 112, 4, 34, 4, 32])
type Dictionary = Record<string, unknown>;
const dictionary = (value: unknown): Dictionary => {
  if (!value || typeof value !== "object" || Array.isArray(value) || value instanceof Uint8Array)
    throw new Error("配对消息结构无效")
  return value as Dictionary
}
const wipeHost = (host: PairingHostIdentity): void => {
  host.privateKey.fill(0)
  host.publicKey.fill(0)
  host.hostAltIRK.fill(0)
}
const wipeRecord = (record: PairingRecord): void => {
  record.privateKey.fill(0)
  record.publicKey.fill(0)
  record.altIrk.fill(0)
  record.hostAltIrk?.fill(0)
}
const cloneHost = (host: PairingHostIdentity): PairingHostIdentity => {
  if (!host || typeof host.identifier !== "string" || !host.identifier.length || utf8(host.identifier).length > 255 || /[\u0000-\u001f\u007f]/.test(host.identifier))
    throw new Error("配对主机 identifier 无效")
  if (!(host.privateKey instanceof Uint8Array) || host.privateKey.length !== 32 || !(host.publicKey instanceof Uint8Array) || host.publicKey.length !== 32 || !(host.hostAltIRK instanceof Uint8Array) || host.hostAltIRK.length !== 16)
    throw new Error("配对主机密钥长度无效")
  return { identifier: host.identifier, privateKey: host.privateKey.slice(), publicKey: host.publicKey.slice(), hostAltIRK: host.hostAltIRK.slice() }
}
export const createHostIdentity = async (): Promise<PairingHostIdentity> => {
  const pair: CryptoKeyPair = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"])
  let privateDER: Uint8Array | undefined
  try {
    privateDER = new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey) as ArrayBuffer)
    const publicKey: Uint8Array = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey))
    if (privateDER.length !== 48 || !equalBytes(privateDER.subarray(0, 16), PRIVATE_PREFIX) || publicKey.length !== 32)
      throw new Error("无法生成配对身份")
    const identifier: string = crypto.randomUUID().toUpperCase()
    const hostAltIRK: Uint8Array = crypto.getRandomValues(new Uint8Array(16))
    return { identifier, privateKey: privateDER.slice(16), publicKey, hostAltIRK }
  }
  finally {
    privateDER?.fill(0)
  }
}
const nonce = (step: number): Uint8Array => {
  return concat(new Uint8Array(4), utf8(`PS-Msg0${step}`))
}
const strictTLV = (bytes: Uint8Array): Map<number, Uint8Array> => {
  const seen: Set<number> = new Set<number>()
  let offset: number = 0
  let previous: number = -1
  while (offset < bytes.length) {
    if (offset + 2 > bytes.length)
      throw new Error("TLV8 尾部截断")
    const type: number = bytes[offset]
    const length: number = bytes[offset + 1]
    if (offset + 2 + length > bytes.length || (seen.has(type) && type !== previous))
      throw new Error("TLV8 截断或重复字段")
    seen.add(type)
    previous = type
    offset += 2 + length
  }
  return decodeTLV8(bytes)
}
const handshakeResponse = (value: unknown, pinless: boolean): unknown => {
  const request: Dictionary = dictionary(dictionary(value).request)
  const handshake: Dictionary = dictionary(dictionary(dictionary(request._0).handshake)._0)
  const version: unknown = handshake.wireProtocolVersion
  if (typeof version !== "number" || !Number.isSafeInteger(version) || version < 8)
    throw new Error("设备配对协议版本无效")
  const minimum: unknown = handshake.minimumSupportedWireProtocolVersion
  if (minimum !== undefined && (typeof minimum !== "number" || !Number.isSafeInteger(minimum) || minimum < 0 || minimum > 26 || minimum > version))
    throw new Error("设备配对协议版本不兼容")
  const hostOptions: Dictionary = handshake.hostOptions === undefined ? {} : dictionary(handshake.hostOptions)
  if (hostOptions.attemptPairVerify !== undefined && hostOptions.attemptPairVerify !== false) throw new Error("仅支持设备发起的首次 PIN 配对")
  const identifiers: unknown[] = [request.identifier, request.requestIdentifier].filter((id: unknown): boolean => id !== undefined)
  for (const id of identifiers) {
    if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 0)
      throw new Error("配对请求 identifier 无效")
    if (id !== identifiers[0])
      throw new Error("配对请求 identifier 冲突")
  }
  return { response: { forRequestIdentifier: identifiers[0] ?? 0, _1: { handshake: { _0: {
            wireProtocolVersion: 26,
            minimumSupportedWireProtocolVersion: 8,
            deviceOptions: { allowsPairSetup: true, allowsPinlessPairing: pinless, allowsIncomingTunnelConnections: false, allowsUpgradeOfLockdownPairings: false, allowsSharingSensitiveInfo: false },
            peerDeviceInfo: { udid: "", deviceKVSIncludesSensitiveInfo: false, identifier: "", name: HOST_NAME, model: "Mac17,7" },
          } } } } }
}
const pairingMessage = (value: unknown, state: number): Map<number, Uint8Array> => {
  const data: Dictionary = dictionary(dictionary(dictionary(dictionary(value).event)._0).pairingData)
  const payload: Dictionary = dictionary(data._0)
  if (payload.kind !== undefined && payload.kind !== "setupManualPairing")
    throw new Error("配对消息 kind 无效")
  if (payload.startNewSession !== undefined && (typeof payload.startNewSession !== "boolean" || (state !== 1 && payload.startNewSession)))
    throw new Error("配对会话被意外重启")
  const text: unknown = payload.data
  if (typeof text !== "string" || !text.length || text.length > 65535 || text.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(text))
    throw new Error("配对消息编码无效")
  const bytes: Uint8Array = fromBase64(text)
  try {
    if (toBase64(bytes) !== text)
      throw new Error("配对消息编码无效")
    const tlv: Map<number, Uint8Array> = strictTLV(bytes)
    const states: Uint8Array | undefined = tlv.get(T.State)
    if (tlv.has(T.ErrorResponse) || states?.length !== 1 || states[0] !== state)
      throw new Error("配对状态不匹配")
    if (state === 1 && tlv.has(T.Method) && (tlv.get(T.Method)!.length !== 1 || tlv.get(T.Method)![0] !== 0))
      throw new Error("仅支持 PIN Pair-Setup")
    return tlv
  }
  finally {
    bytes.fill(0)
  }
}
const verifyController = async (identity: Map<number, Uint8Array>, key: Uint8Array): Promise<boolean> => {
  const id: Uint8Array | undefined = identity.get(T.Identifier)
  const publicKey: Uint8Array | undefined = identity.get(T.PublicKey)
  const signature: Uint8Array | undefined = identity.get(T.Signature)
  // WLOC 基线接受仅含 Info 的 M5，但不接受不完整的长期身份信息。
  if (!id && !publicKey && !signature)
    return false
  if (!id?.length || id.length > 1024 || publicKey?.length !== 32 || signature?.length !== 64 || fromUtf8(id).includes("\0") || !equalBytes(utf8(fromUtf8(id)), id))
    throw new Error("设备长期身份字段无效")
  const controllerX: Uint8Array = await hkdfSha512(key, utf8("Pair-Setup-Controller-Sign-Salt"), utf8("Pair-Setup-Controller-Sign-Info"))
  const message: Uint8Array = concat(controllerX, id, publicKey)
  try {
    const peer: CryptoKey = await crypto.subtle.importKey("raw", toArrayBuffer(publicKey), "Ed25519", false, ["verify"])
    if (!await crypto.subtle.verify("Ed25519", peer, toArrayBuffer(signature), toArrayBuffer(message)))
      throw new Error("设备长期身份签名验证失败")
    return true
  }
  finally {
    controllerX.fill(0)
    message.fill(0)
  }
}
const acceptPairing = 
/** 每次调用独占 host；调用方须等待底层任务结束后再清零。 */
async (socket: RpPairingSocket, host: PairingHostIdentity, pin: string, pinless: boolean, check: () => void, status: (text: string) => void): Promise<PairingRecord> => {
  const secrets: Uint8Array[] = []
  let identity: Map<number, Uint8Array> | undefined
  let info: Record<string, OpackValue> | undefined
  const keep = (bytes: Uint8Array): Uint8Array => { secrets.push(bytes); return bytes; }
  const send = async (entries: TLV8Entry[]): Promise<void> => {
    check()
    const encoded: Uint8Array = encodeTLV8(entries)
    try {
      await socket.sendPlain({ event: { _0: { pairingData: { _0: { data: toBase64(encoded), startNewSession: false, kind: "setupManualPairing" } } } } })
      check()
    }
    finally {
      encoded.fill(0)
    }
  }
  const receive = async (state: number): Promise<Map<number, Uint8Array>> => {
    check()
    const value: unknown = await socket.receive()
    check()
    const tlv: Map<number, Uint8Array> = pairingMessage(value, state)
    for (const bytes of tlv.values())
      keep(bytes)
    return tlv
  }
  try {
    check()
    const request: unknown = await socket.receive()
    check()
    await socket.sendPlain(handshakeResponse(request, pinless))
    check()
    await receive(1)
    const challenge: SRPChallenge = await createSRP(pin)
    check()
    await send([{ type: T.State, data: new Uint8Array([2]) }, { type: T.Salt, data: challenge.salt }, { type: T.PublicKey, data: challenge.publicKey }])
    const m3: Map<number, Uint8Array> = await receive(3)
    const A: Uint8Array | undefined = m3.get(T.PublicKey)
    const proof: Uint8Array | undefined = m3.get(T.Proof)
    if (!A?.length || A.length > 384 || proof?.length !== 64)
      throw new Error("无效的 SRP 证明")
    const reply: Awaited<ReturnType<SRPChallenge["prove"]>> = await challenge.prove(A)
    keep(reply.key)
    keep(reply.clientProof)
    keep(reply.serverProof)
    check()
    if (!equalBytes(proof, reply.clientProof)) {
      await send([{ type: T.State, data: new Uint8Array([4]) }, { type: T.ErrorResponse, data: new Uint8Array([2]) }])
      throw new Error("配对 PIN 不匹配，请重试")
    }
    await send([{ type: T.State, data: new Uint8Array([4]) }, { type: T.Proof, data: reply.serverProof }])
    const cipher: Uint8Array = keep(await hkdfSha512(reply.key, utf8("Pair-Setup-Encrypt-Salt"), utf8("Pair-Setup-Encrypt-Info")))
    check()
    const m5: Map<number, Uint8Array> = await receive(5)
    const encrypted: Uint8Array | undefined = m5.get(T.EncryptedData)
    if (!encrypted || encrypted.length < 16)
      throw new Error("缺少设备身份")
    const plain: Uint8Array = keep(await chachaOpen(cipher, nonce(5), encrypted))
    check()
    identity = strictTLV(plain)
    const infoBytes: Uint8Array | undefined = identity.get(T.Info)
    if (!infoBytes)
      throw new Error("缺少设备身份信息")
    info = dictionary(decode(infoBytes)) as Record<string, OpackValue>
    if (!(info.altIRK instanceof Uint8Array) || info.altIRK.length !== 16)
      throw new Error("设备身份 IRK 无效")
    for (const field of ["accountID", "model", "name", "remotepairing_udid"]) {
      const value: OpackValue = info[field]
      if (typeof value !== "string" || utf8(value).length > 1024 || value.includes("\0"))
        throw new Error("设备身份字段无效")
    }
    const verified: boolean = await verifyController(identity, reply.key)
    check()
    status(verified ? "设备长期身份签名已验证，正在完成 PIN 配对…" : "正在完成 PIN 配对（兼容 Info-only 身份，未提供长期签名）…")
    check()
    const accessoryX: Uint8Array = keep(await hkdfSha512(reply.key, utf8("Pair-Setup-Accessory-Sign-Salt"), utf8("Pair-Setup-Accessory-Sign-Info")))
    check()
    const signed: Uint8Array = keep(concat(accessoryX, utf8(host.identifier), host.publicKey))
    const signature: Uint8Array = keep(await ed25519Sign(host.privateKey, signed))
    check()
    const hostInfo: Uint8Array = keep(encode({ altIRK: host.hostAltIRK, btAddr: "11:22:33:44:55:66", mac: new Uint8Array([17, 34, 51, 68, 85, 102]), remotepairing_serial_number: "AAAAAAAAAAAA", accountID: host.identifier, remotepairing_udid: "", model: "Mac17,7", name: HOST_NAME }))
    const m6: Uint8Array = keep(encodeTLV8([{ type: T.Identifier, data: utf8(host.identifier) }, { type: T.PublicKey, data: host.publicKey }, { type: T.Signature, data: signature }, { type: T.Info, data: hostInfo }]))
    const sealed: Uint8Array = keep(await chachaSeal(cipher, nonce(6), m6))
    check()
    await send([{ type: T.EncryptedData, data: sealed }, { type: T.State, data: new Uint8Array([6]) }])
    check()
    return { identifier: host.identifier, privateKey: host.privateKey.slice(), publicKey: host.publicKey.slice(), altIrk: info.altIRK.slice(), hostAltIrk: host.hostAltIRK.slice(), deviceName: info.name as string, deviceUDID: info.remotepairing_udid as string }
  }
  finally {
    for (const bytes of secrets)
      bytes.fill(0)
    if (identity)
      for (const bytes of identity.values())
        bytes.fill(0)
    for (const value of Object.values(info ?? {})) {
      if (!(value instanceof Uint8Array)) continue
      value.fill(0)
    }
  }
}
/** 反向 TCP 监听配合 Bonjour；设备作为发起端，本机作为设备响应端。
 * UI 持有自己的 host 与后台保活租约；首次 await 前同步复制 host。
 * 取消会及时返回，仍在运行的底层任务独占另一份副本，直到该任务结束。
 */
export const pairThisDevice = async (host: PairingHostIdentity, pin: string, options: PairingOptions = {}): Promise<PairingRecord> => {
  if (typeof pin !== "string" || !/^\d{6}$/.test(pin))
    throw new Error("配对 PIN 无效")
  if (!options || typeof options !== "object" || (options.onStatus !== undefined && typeof options.onStatus !== "function") || (options.shouldStop !== undefined && typeof options.shouldStop !== "function"))
    throw new Error("配对 options 无效")
  const pinless: boolean = options.pinless === true
  if (pinless && pin !== "000000")
    throw new Error("免输码模式的 SRP 参数无效")
  const owned: PairingHostIdentity = cloneHost(host)
  let ended: boolean = false
  let server: Server | undefined
  let publication: BonjourPublication | undefined
  let active: {
    stopped: boolean;
    timer?: ReturnType<typeof setTimeout>;
  } | undefined
  const sockets: Set<Socket> = new Set<Socket>()
  let setupTimer: ReturnType<typeof setTimeout> | undefined
  let waitTimer: ReturnType<typeof setTimeout> | undefined
  let poll: ReturnType<typeof setInterval> | undefined
  let resolveResult!: (record: PairingRecord) => void
  let rejectResult!: (error: Error) => void
  const result: Promise<PairingRecord> = new Promise<PairingRecord>((resolve: (record: PairingRecord) => void, reject: (error: Error) => void): void => { resolveResult = resolve; rejectResult = reject; })
  const closeListener = (): void => {
    try {
      server?.close((): void => { })
    }
    catch { /* 未激活或迟到的监听由其回调再次关闭。 */ }
  }
  const destroy = (socket: Socket): void => {
    try {
      socket.destroy()
    }
    catch { /* 清理失败不能覆盖业务结果。 */ }
  }
  const finish = (error?: Error, record?: PairingRecord): void => {
    if (ended && record) wipeRecord(record)
    if (ended) return
    ended = true
    if (active) active.stopped = true
    if (active?.timer !== undefined) clearTimeout(active.timer)
    if (poll !== undefined)
      clearInterval(poll)
    if (setupTimer !== undefined)
      clearTimeout(setupTimer)
    if (waitTimer !== undefined)
      clearTimeout(waitTimer)
    try {
      publication?.stop()
    }
    catch { /* 尽力清理原生资源，失败不覆盖业务结果。 */ }
    for (const socket of sockets)
      destroy(socket)
    sockets.clear()
    closeListener()
    wipeHost(owned)
    if (record)
      resolveResult(record)
    else
      rejectResult(error ?? new Error("配对已结束"))
  }
  const check = (): void => {
    if (ended)
      throw new Error("配对已结束")
    try {
      if (!options.shouldStop) return
      const stopped: unknown = options.shouldStop()
      if (typeof stopped !== "boolean") throw new Error("配对取消检查必须返回 boolean")
      if (stopped) throw new Error("配对已取消")
    }
    catch (error: unknown) {
      const failure: Error = error instanceof Error ? error : new Error("配对取消检查失败")
      finish(failure)
      throw failure
    }
  }
  const status = (text: string): void => {
    check()
    try {
      options.onStatus?.(text)
    }
    catch {
      finish(new Error("配对状态回调失败"))
    }
    check()
  }
  const setupDeadline = (label: string): void => {
    if (setupTimer !== undefined)
      clearTimeout(setupTimer)
    setupTimer = setTimeout((): void => finish(new Error(`${label}超时`)), 10000)
  }
  const accept = (socket: Socket): void => {
    socket.on("error", (): void => { })
    try {
      check()
    }
    catch {
      destroy(socket)
      return
    }
    if (active) {
      destroy(socket)
      return
    }
    const attempt: {
      stopped: boolean;
      timer?: ReturnType<typeof setTimeout>;
    } = { stopped: false }
    const identity: PairingHostIdentity = cloneHost(owned)
    active = attempt
    sockets.add(socket)
    const attemptCheck = (): void => {
      check()
      if (attempt.stopped)
        throw new Error("本次配对已结束")
    }
    const failed = (error: unknown): void => {
      if (attempt.stopped || ended)
        return
      const failure: Error = error instanceof Error ? error : new Error(String(error))
      finish(failure)
    }
    attempt.timer = setTimeout((): void => failed(new Error("配对握手超时")), 90000)
    // 底层任务可能在取消或超时后继续运行，绝不使用 UI 持有的基础副本。
    const task: Promise<PairingRecord> = Promise.resolve().then(async (): Promise<PairingRecord> => {
      attemptCheck()
      status("正在与设备安全配对…")
      return await acceptPairing(new RpPairingSocket(wrapSocket(socket), "device"), identity, pin, pinless, attemptCheck, status)
    })
    void task.then((record: PairingRecord): void => {
      try {
        attemptCheck()
        finish(undefined, record)
      }
      catch {
        wipeRecord(record)
      }
    }, failed).finally((): void => {
      attempt.stopped = true
      if (attempt.timer !== undefined)
        clearTimeout(attempt.timer)
      destroy(socket)
      sockets.delete(socket)
      if (active === attempt)
        active = undefined
      wipeHost(identity)
    }).catch((): void => { })
  }
  const pollCheck = (): void => {
    try { check() } catch { /* check 已执行终态清理。 */ }
  }
  const stopPublication = (resource: BonjourPublication): void => {
    try { resource.stop() } catch { /* 尽力回收迟到的原生资源。 */ }
  }
  const published = (resource: BonjourPublication): void => {
    if (ended) return stopPublication(resource)
    publication = resource
    try {
      check()
      if (setupTimer !== undefined) clearTimeout(setupTimer)
      waitTimer = setTimeout((): void => finish(new Error("等待配对超时，请重新开始")), 180000)
      status(pinless ? "免输码配对已就绪，请在系统设置中选择“与 TestFlight Relay 配对”并确认，无需输入六位码" : "已就绪，请在设置中选择“与 TestFlight Relay 配对”并输入 PIN")
    } catch (error: unknown) {
      finish(error instanceof Error ? error : new Error("配对发布失败"))
    }
  }
  const listening = (): void => {
    if (ended) return closeListener()
    try {
      check()
      const address: ReturnType<Server["address"]> = server!.address()
      if (!address || typeof address === "string" || !Number.isInteger(address.port) || address.port < 1 || address.port > 65535) throw new Error("没有有效的配对监听端口")
      setupDeadline("发布配对 Bonjour")
      const txt: Record<string, string> = { ...pairingTXT(owned.identifier, owned.hostAltIRK), name: HOST_NAME }
      const pending: Promise<BonjourPublication> = Bonjour.publish({ name: owned.identifier, type: SERVICE_TYPE, port: address.port, txtRecord: txt, includePeerToPeer: true })
      void pending.then(published, (error: unknown): void => finish(error instanceof Error ? error : new Error("配对 Bonjour 发布失败"))).catch((): void => {})
    } catch (error: unknown) {
      finish(error instanceof Error ? error : new Error("启动配对失败"))
    }
  }
  try {
    check()
    poll = setInterval(pollCheck, 50)
    server = createServer({ noDelay: true }, accept)
    server.maxConnections = 1
    server.on("error", (error: Error): void => finish(error))
    server.on("close", (): void => { if (!ended) finish(new Error("配对监听意外关闭")) })
    server.on("listening", (): void => { if (ended) closeListener() })
    setupDeadline("启动配对监听")
    server.listen({ port: 0 }, listening)
  } catch (error: unknown) {
    finish(error instanceof Error ? error : new Error("启动配对失败"))
  }
  return await result
}
