// RemotePairing 协议（对应 idevice 的 remote_pairing）。
//
// 线路格式：b"RPPairing" + 2 字节大端长度 + JSON 信封。
// 信封分明文与流加密两种：
//   {"message":{"plain":{"_0":…}},"originatedBy":"host","sequenceNumber":n}
//   {"message":{"streamEncrypted":{"_0":"<base64>"}},"originatedBy":"host","sequenceNumber":n}
// 字节字段在 JSON 里一律 base64。
//
// 握手顺序：attemptPairVerify → pair-verify(M1..M4) → createListener 取隧道端口。
import { concat, fromBase64, fromUtf8, readU16BE, toBase64, u16be, u64le, utf8, } from "./bytes"
import { chachaOpen, chachaSeal, ed25519Sign, generateX25519, hkdfSha512, x25519SharedSecret, } from "./crypto_utils"
import { debugLog } from "./debug"
import type { PairingRecord } from "./pairing"
import { BufferedReader, writeAll, type ByteStream } from "./stream"
import { decodeTLV8, encodeTLV8, errorCode, hasError, TLV8Type } from "./tlv8"
const FRAME_MAGIC: Uint8Array<ArrayBufferLike> = utf8("RPPairing")
/** 与 idevice 的 WIRE_PROTOCOL_VERSION 保持一致。 */
const WIRE_PROTOCOL_VERSION: 19 = 19
const PAIR_VERIFY_SALT: Uint8Array<ArrayBufferLike> = utf8("Pair-Verify-Encrypt-Salt")
const PAIR_VERIFY_INFO: Uint8Array<ArrayBufferLike> = utf8("Pair-Verify-Encrypt-Info")
const CLIENT_ENCRYPT_INFO: Uint8Array<ArrayBufferLike> = utf8("ClientEncrypt-main")
const SERVER_ENCRYPT_INFO: Uint8Array<ArrayBufferLike> = utf8("ServerEncrypt-main")
const EMPTY: Uint8Array<ArrayBuffer> = new Uint8Array(0)
const pairVerifyNonce = (step: number): Uint8Array => {
  const nonce: Uint8Array<ArrayBuffer> = new Uint8Array(12)
  nonce.set(utf8(`PV-Msg0${step}`), 4)
  return nonce
}
const streamNonce = (sequence: number): Uint8Array => {
  const nonce: Uint8Array<ArrayBuffer> = new Uint8Array(12)
  nonce.set(u64le(sequence), 0)
  return nonce
}
export class PairVerifyRejected extends Error {
  constructor(readonly code: number | null, message: string) {
    super(message)
  }
}
export class RpPairingSocket {
  private sequence = 0
  private readonly reader: BufferedReader
  constructor(private readonly stream: ByteStream, private readonly originatedBy: "host" | "device" = "host") {
    this.reader = new BufferedReader(stream)
  }
  private sendFrame = async (value: unknown): Promise<void> => {
    const body: Uint8Array<ArrayBufferLike> = utf8(JSON.stringify(value))
    if (body.length > 0xffff)
      throw new Error("RPPairing 帧超过 65535 字节")
    await writeAll(this.stream, concat(FRAME_MAGIC, u16be(body.length), body))
  }
  sendPlain = async (value: unknown): Promise<void> => {
    await this.sendFrame({
      message: { plain: { _0: value } },
      originatedBy: this.originatedBy,
      sequenceNumber: this.sequence,
    })
    this.sequence += 1
  }
  sendEncrypted = async (ciphertext: Uint8Array): Promise<void> => {
    await this.sendFrame({
      message: { streamEncrypted: { _0: toBase64(ciphertext) } },
      originatedBy: this.originatedBy,
      sequenceNumber: this.sequence,
    })
    this.sequence += 1
  }
  receive = 
  /** 明文信封返回其 `_0`，加密信封返回整个 message 字典。 */
  async (): Promise<any> => {
    const magic: Uint8Array<ArrayBufferLike> = await this.reader.readExact(FRAME_MAGIC.length)
    for (let i: number = 0; i < FRAME_MAGIC.length; i++) {
      if (magic[i] !== FRAME_MAGIC[i]) {
        throw new Error(`不是 RemotePairing 服务（帧头为 ${fromUtf8(magic).replace(/[^\x20-\x7e]/g, ".")}）`)
      }
    }
    const length: number = readU16BE(await this.reader.readExact(2), 0)
    const body: Uint8Array<ArrayBufferLike> = await this.reader.readExact(length)
    const json: any = JSON.parse(fromUtf8(body))
    const plain: any = json?.message?.plain?._0
    return plain !== undefined ? plain : json?.message
  }
  close = (): Promise<void> => {
    return this.stream.close()
  }
}
/**
 * 握手响应里设备自报的能力。
 *
 * 实测 iOS 27 的响应只有协议版本与开关，没有设备名/型号——设备名要另外问
 * CoreDevice 的服务，这里拿不到，界面上就用配对记录里的名字。
 * 形如：
 * ```json
 * { "wireProtocolVersion": 26, "minimumSupportedWireProtocolVersion": 8,
 *   "deviceOptions": { "allowsIncomingTunnelConnections": true, … } }
 * ```
 */
export interface PeerHandshakeInfo {
  wireProtocolVersion?: number;
  minimumWireProtocolVersion?: number;
  /** 为 false 时设备不接受隧道连接，再往下走也没用。 */
  allowsIncomingTunnelConnections?: boolean;
  /** 为 false 时设备多半不接受在本机直接发起 pair-setup。 */
  allowsPairSetup?: boolean;
}
export class RemotePairingClient {
  private encryptedSequence: number = 0
  private state: "new" | "verifying" | "verified" | "failed" | "closed" = "new"
  private encryptedInFlight: boolean = false
  private handshakeInFlight: boolean = false
  private closePromise: Promise<void> | null = null
  private clientKey: Uint8Array = EMPTY
  private serverKey: Uint8Array = EMPTY
  private sharedSecret: Uint8Array = EMPTY
  constructor(private readonly socket: RpPairingSocket) { }
  /**
   * 关闭连接。
   *
   * 先把密钥材料清零再关：这几个数组里是 pair-verify 协商出的共享密钥和
   * 两个方向的流密钥，会话结束后没有任何理由继续留在内存里。
   */
  close = (): Promise<void> => {
    this.state = "closed"
    this.clearKeys()
    return this.closeSocket()
  }
  private clearKeys = (): void => {
    this.clientKey.fill(0)
    this.serverKey.fill(0)
    this.sharedSecret.fill(0)
    this.clientKey = EMPTY
    this.serverKey = EMPTY
    this.sharedSecret = EMPTY
  }
  private closeSocket = (): Promise<void> => {
    if (!this.closePromise) {
      this.closePromise = Promise.resolve().then((): Promise<void> => this.socket.close())
    }
    return this.closePromise
  }
  private invalidate = async (): Promise<void> => {
    if (this.state !== "closed")
      this.state = "failed"
    this.clearKeys()
    await this.closeSocket().catch((): void => { })
  }
  private requireState = (expected: "new" | "verifying" | "verified"): void => {
    if (this.state !== expected)
      throw new Error(`RemotePairing 会话状态无效：${this.state}（需要 ${expected}）`)
  }
  /** pair-verify 协商出的原始共享密钥，同时也是隧道的 TLS-PSK。 */
  get preSharedKey(): Uint8Array {
    this.requireState("verified")
    return this.sharedSecret
  }
  attemptPairVerify = 
  /** 第一步握手，顺带拿到设备自报的名称与型号。 */
  async (): Promise<PeerHandshakeInfo> => {
    this.requireState("new")
    if (this.handshakeInFlight)
      throw new Error("RemotePairing 握手正在进行")
    this.handshakeInFlight = true
    try {
      return await this.performHandshake()
    }
    catch (error: unknown) {
      await this.invalidate()
      throw error
    }
    finally {
      this.handshakeInFlight = false
    }
  }
  private performHandshake = async (): Promise<PeerHandshakeInfo> => {
    await this.socket.sendPlain({
      request: {
        _0: {
          handshake: {
            _0: {
              hostOptions: { attemptPairVerify: true },
              wireProtocolVersion: WIRE_PROTOCOL_VERSION,
            },
          },
        },
      },
    })
    this.requireState("new")
    const response: any = await this.socket.receive()
    this.requireState("new")
    const handshake: any = response?.response?._1?.handshake?._0
    if (!handshake)
      throw new Error("设备未返回握手响应")
    debugLog("pair", "握手响应原文", JSON.stringify(handshake).slice(0, 600))
    const options: any = handshake.deviceOptions ?? {}
    const info: PeerHandshakeInfo = {
      wireProtocolVersion: handshake.wireProtocolVersion,
      minimumWireProtocolVersion: handshake.minimumSupportedWireProtocolVersion,
      allowsIncomingTunnelConnections: options.allowsIncomingTunnelConnections,
      allowsPairSetup: options.allowsPairSetup,
    }
    if (info.allowsIncomingTunnelConnections === false) {
      throw new Error("设备声明不接受隧道连接（allowsIncomingTunnelConnections=false），无法建立定位会话。")
    }
    return info
  }
  validatePairing = 
  /**
   * pair-verify M1–M4。
   *
   * 与 idevice 的 validate_pairing 一致：不校验 M2 里设备的 Ed25519 签名
   * （配对文件本来就不含设备公钥），M3 被接受只证明设备接受主机凭据，不能据此宣称客户端已强认证设备身份。
   */
  async (record: PairingRecord): Promise<void> => {
    this.requireState("new")
    if (this.handshakeInFlight)
      throw new Error("RemotePairing 握手正在进行")
    this.state = "verifying"
    let sharedSecret: Uint8Array = EMPTY
    let sessionKey: Uint8Array = EMPTY
    let clientKey: Uint8Array = EMPTY
    let serverKey: Uint8Array = EMPTY
    try {
      const ephemeral: import("./crypto_utils").X25519KeyPair = await generateX25519()
      this.requireState("verifying")
      // M1：带上本机临时公钥
      await this.sendPairingData({
        data: toBase64(encodeTLV8([
          { type: TLV8Type.State, data: new Uint8Array([0x01]) },
          { type: TLV8Type.PublicKey, data: ephemeral.publicKey },
        ])),
        kind: "verifyManualPairing",
        startNewSession: true,
      })
      // M2：设备回临时公钥
      const m2: Map<number, Uint8Array<ArrayBufferLike>> = decodeTLV8(await this.receivePairingData())
      if (hasError(m2)) {
        throw new PairVerifyRejected(errorCode(m2), "设备拒绝了这次 pair-verify")
      }
      // 除了看有没有 error，还要确认设备确实走到了 M2 这一步——
      // 状态对不上说明双方的状态机已经错位，继续谈下去只会得到难懂的错误。
      const m2State: Uint8Array | undefined = m2.get(TLV8Type.State)
      if (m2State?.length !== 1 || m2State[0] !== 2)
        throw new Error("pair-verify M2 状态无效")
      const devicePublicKey: Uint8Array | undefined = m2.get(TLV8Type.PublicKey)
      if (!devicePublicKey || devicePublicKey.length !== 32) {
        throw new Error("设备未返回有效的临时公钥")
      }
      sharedSecret = await x25519SharedSecret(ephemeral.privateKey, devicePublicKey)
      this.requireState("verifying")
      sessionKey = await hkdfSha512(sharedSecret, PAIR_VERIFY_SALT, PAIR_VERIFY_INFO)
      this.requireState("verifying")
      // M3：用配对记录里的私钥签 clientPub ‖ identifier ‖ devicePub
      const identifier: Uint8Array<ArrayBufferLike> = utf8(record.identifier)
      const signature: Uint8Array<ArrayBufferLike> = await ed25519Sign(record.privateKey, concat(ephemeral.publicKey, identifier, devicePublicKey))
      this.requireState("verifying")
      const inner: Uint8Array<ArrayBufferLike> = encodeTLV8([
        { type: TLV8Type.Identifier, data: identifier },
        { type: TLV8Type.Signature, data: signature },
      ])
      const encrypted: Uint8Array<ArrayBufferLike> = await chachaSeal(sessionKey, pairVerifyNonce(3), inner)
      await this.sendPairingData({
        data: toBase64(encodeTLV8([
          { type: TLV8Type.State, data: new Uint8Array([0x03]) },
          { type: TLV8Type.EncryptedData, data: encrypted },
        ])),
        kind: "verifyManualPairing",
        startNewSession: false,
      })
      // M4：设备确认
      const m4: Map<number, Uint8Array<ArrayBufferLike>> = decodeTLV8(await this.receivePairingData())
      if (hasError(m4)) {
        await this.sendPairVerifyFailed()
        throw new PairVerifyRejected(errorCode(m4), "设备不认这份配对记录。请用「配对这台设备」重新配对，或从 wloc 重新导出本机记录。")
      }
      const m4State: Uint8Array | undefined = m4.get(TLV8Type.State)
      if (m4State?.length !== 1 || m4State[0] !== 4)
        throw new Error("pair-verify M4 状态无效")
      clientKey = await hkdfSha512(sharedSecret, EMPTY, CLIENT_ENCRYPT_INFO)
      this.requireState("verifying")
      serverKey = await hkdfSha512(sharedSecret, EMPTY, SERVER_ENCRYPT_INFO)
      this.requireState("verifying")
      // 检查与提交之间没有 await；close 后不能重新写入密钥。
      this.sharedSecret = sharedSecret
      this.clientKey = clientKey
      this.serverKey = serverKey
      sharedSecret = EMPTY
      clientKey = EMPTY
      serverKey = EMPTY
      this.state = "verified"
    }
    catch (error: unknown) {
      // close 可能等待底层 I/O；局部秘密先擦除，不依赖 socket 关闭完成。
      sharedSecret.fill(0)
      sessionKey.fill(0)
      clientKey.fill(0)
      serverKey.fill(0)
      await this.invalidate()
      throw error
    }
    finally {
      sharedSecret.fill(0)
      sessionKey.fill(0)
      clientKey.fill(0)
      serverKey.fill(0)
    }
  }
  createTcpListener = 
  /**
   * 请设备开一条 TCP 隧道监听，返回端口。此请求必须加密发送。
   *
   * 监听是一次性的：谁先连上就归谁，所以拿到端口后不要做任何「探一下通不通」
   * 之类的动作，那会把它消费掉。
   *
   * `peerConnectionsInfo` 是 pymobiledevice3 会带、idevice 不带的字段，
   * 用于告诉设备这条连接归哪个进程。两种都试过才知道 iOS 27 认不认。
   */
  async (options: {
    peerConnectionsInfo?: boolean;
  } = {}): Promise<number> => {
    const listener: Record<string, unknown> = {
      key: toBase64(this.preSharedKey),
      transportProtocolType: "tcp",
    }
    if (options.peerConnectionsInfo) {
      listener.peerConnectionsInfo = [{ owningPID: 1, owningProcessName: "CoreDeviceService" }]
    }
    const response: any = await this.sendEncryptedRequest({ request: { _0: { createListener: listener } } })
    this.requireState("verified")
    const port: unknown = response?.createListener?.port
    if (typeof port !== "number" || !Number.isInteger(port) || port <= 0 || port > 65535) {
      await this.invalidate()
      throw new Error("设备返回了无效的隧道端口")
    }
    return port
  }
  private sendPairingData = async (payload: Record<string, unknown>): Promise<void> => {
    this.requireState("verifying")
    await this.socket.sendPlain({ event: { _0: { pairingData: { _0: payload } } } })
    this.requireState("verifying")
  }
  private receivePairingData = async (): Promise<Uint8Array> => {
    this.requireState("verifying")
    const response: any = await this.socket.receive()
    this.requireState("verifying")
    const event: any = response?.event?._0 ?? response
    const data: any = event?.pairingData?._0?.data ?? event?.pairingData?.data
    if (typeof data !== "string") {
      throw new Error(`设备返回了意外的配对响应：${JSON.stringify(response).slice(0, 160)}`)
    }
    return fromBase64(data)
  }
  private sendPairVerifyFailed = async (): Promise<void> => {
    try {
      this.requireState("verifying")
      await this.socket.sendPlain({ event: { _0: { pairVerifyFailed: {} } } })
    }
    catch {
      // 失败通知本身发不出去也无所谓，调用方已经要报错了。
    }
  }
  /** 双向使用不同 key，共用本次 nonce；失败即废弃会话，禁止原会话重试。 */
  private sendEncryptedRequest = async (request: unknown): Promise<any> => {
    this.requireState("verified")
    // 拒绝并发而非共享响应：每个 RPC 独占完整的一问一答。
    if (this.encryptedInFlight)
      throw new Error("RemotePairing 加密请求正在进行")
    this.encryptedInFlight = true
    try {
      if (!Number.isSafeInteger(this.encryptedSequence) || this.encryptedSequence >= Number.MAX_SAFE_INTEGER) {
        throw new Error("RemotePairing 加密序号耗尽")
      }
      const nonce: Uint8Array = streamNonce(this.encryptedSequence)
      // 在任何 await 前消费序号；失败后仍必须废弃会话。
      this.encryptedSequence += 1
      const ciphertext: Uint8Array = await chachaSeal(this.clientKey, nonce, utf8(JSON.stringify(request)))
      this.requireState("verified")
      await this.socket.sendEncrypted(ciphertext)
      this.requireState("verified")
      const message: any = await this.socket.receive()
      this.requireState("verified")
      const encoded: unknown = message?.streamEncrypted?._0
      if (typeof encoded !== "string")
        throw new Error("设备未返回加密响应")
      const plaintext: Uint8Array = await chachaOpen(this.serverKey, nonce, fromBase64(encoded))
      this.requireState("verified")
      const value: any = JSON.parse(fromUtf8(plaintext))
      const result: any = value?.response?._1
      if (result === undefined)
        throw new Error("加密响应缺少 response._1")
      return result
    }
    catch (error: unknown) {
      await this.invalidate()
      throw error
    }
    finally {
      this.encryptedInFlight = false
    }
  }
}
