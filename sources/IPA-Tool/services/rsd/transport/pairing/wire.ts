import type { RSDConnection } from "../connection"
import { readExact } from "../stream"
import { decodeTLV as parseTLV, encodeTLV as tlv } from "./tlv"

const encoder = new TextEncoder()
const decoder = new TextDecoder("utf-8", { fatal: true })
const magic = encoder.encode("RPPairing")
const empty = new Uint8Array()
const ed25519Header = new Uint8Array(Buffer.from("302e020100300506032b657004220420", "hex"))
const combine = (...parts: Uint8Array[]) => new Uint8Array(Buffer.concat(parts))
const toBuffer = (bytes: Uint8Array) => new Uint8Array(bytes).buffer
const pairingError = (code: string) => new Error(code)

const derive = async (key: Uint8Array, info: string, salt: Uint8Array = empty) => {
  const material = await crypto.subtle.importKey("raw", toBuffer(key), "HKDF", false, ["deriveBits"])
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-512", salt: toBuffer(salt), info: toBuffer(encoder.encode(info)) },
    material, 256,
  ))
}
const encrypt = async (key: Uint8Array, nonce: Uint8Array, payload: Uint8Array) =>
  new Uint8Array(await crypto.chacha20Poly1305.encrypt({ key: toBuffer(key), nonce: toBuffer(nonce) }, toBuffer(payload)))

export type PairingCredentials = { identifier: string; privateKey: string; altIrk?: string }

export class PairingChannel {
  private sequence = 0
  private secret = empty

  constructor(private readonly connection: RSDConnection) {}

  private async exchange(message: object) {
    const value = encoder.encode(JSON.stringify({ message, originatedBy: "host", sequenceNumber: this.sequence++ }))
    if (value.length > 65535) throw pairingError("RSD_PAIRING_FRAME")
    await this.connection.write(combine(magic, Uint8Array.of(value.length >>> 8, value.length & 255), value))
    return this.receive()
  }

  private async receive() {
    const header = await readExact(this.connection, magic.length + 2)
    if (!magic.every((value, index) => value === header[index])) throw pairingError("RSD_PAIRING_FRAME")
    const length = new DataView(header.buffer).getUint16(magic.length)
    const envelope = JSON.parse(decoder.decode(await readExact(this.connection, length)))?.message
    return envelope?.plain?._0 ?? envelope
  }

  async probe() {
    const handshake = await this.exchange({ plain: { _0: { request: { _0: {
      handshake: { _0: { hostOptions: { attemptPairVerify: true }, wireProtocolVersion: 19 } },
    } } } } })
    const reply = handshake?.response?._1?.handshake?._0
    if (!reply || reply.deviceOptions?.allowsIncomingTunnelConnections === false) throw pairingError("RSD_PAIRING_UNREACHABLE")
  }

  private async verify(fields: Uint8Array, state: number) {
    const response = await this.exchange({ plain: { _0: { event: { _0: { pairingData: { _0: {
      data: Buffer.from(fields).toString("base64"), kind: "verifyManualPairing", startNewSession: state === 2,
    } } } } } } })
    const event = response?.event?._0 ?? response
    const data = event?.pairingData?._0?.data ?? event?.pairingData?.data
    if (typeof data !== "string") throw pairingError("RSD_PAIRING_REPLY")
    const reply = parseTLV(new Uint8Array(Buffer.from(data, "base64")))
    const rejected = reply.has(7)
    if (rejected && state === 4) await this.sendFailure().catch(() => {})
    if (rejected) throw pairingError("RSD_PAIRING_REJECTED")
    const responseState = reply.get(6)
    if (responseState?.length !== 1 || responseState[0] !== state) throw pairingError("RSD_PAIRING_REPLY")
    return reply
  }

  private async sendFailure() {
    const body = encoder.encode(JSON.stringify({
      message: { plain: { _0: { event: { _0: { pairVerifyFailed: {} } } } } },
      originatedBy: "host", sequenceNumber: this.sequence++,
    }))
    await this.connection.write(combine(magic, Uint8Array.of(body.length >>> 8, body.length & 255), body))
  }

  async validate({ identifier, privateKey }: PairingCredentials) {
    const ephemeral = await crypto.subtle.generateKey("X25519", false, ["deriveBits"])
    const publicKey = new Uint8Array(await crypto.subtle.exportKey("raw", ephemeral.publicKey))
    const second = await this.verify(tlv([6, Uint8Array.of(1)], [3, publicKey]), 2)
    const deviceKey = second.get(3)
    if (deviceKey?.length !== 32) throw pairingError("RSD_PAIRING_REPLY")
    const peer = await crypto.subtle.importKey("raw", toBuffer(deviceKey), "X25519", false, [])
    this.secret = new Uint8Array(await crypto.subtle.deriveBits(
      { name: "X25519", public: peer }, ephemeral.privateKey, 256,
    ))
    if (this.secret.every(value => value === 0)) throw pairingError("RSD_PAIRING_REPLY")

    const sessionKey = await derive(this.secret, "Pair-Verify-Encrypt-Info", encoder.encode("Pair-Verify-Encrypt-Salt"))
    const seed = new Uint8Array(Buffer.from(privateKey, "hex"))
    const privateBytes = combine(ed25519Header, seed)
    try {
      const signingKey = await crypto.subtle.importKey("pkcs8", toBuffer(privateBytes), "Ed25519", false, ["sign"])
      const label = encoder.encode(identifier)
      const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", signingKey,
        toBuffer(combine(publicKey, label, deviceKey))))
      const nonce = new Uint8Array(12)
      nonce.set(encoder.encode("PV-Msg03"), 4)
      const payload = await encrypt(sessionKey, nonce, tlv([1, label], [10, signature]))
      await this.verify(tlv([6, Uint8Array.of(3)], [5, payload]), 4)
    } finally {
      sessionKey.fill(0)
      seed.fill(0)
      privateBytes.fill(0)
    }
  }

  async openTunnel() {
    const clientKey = await derive(this.secret, "ClientEncrypt-main")
    const serverKey = await derive(this.secret, "ServerEncrypt-main")
    const nonce = new Uint8Array(12)
    try {
      const encoded = Buffer.from(this.secret).toString("base64")
      const request = encoder.encode(JSON.stringify({
        request: { _0: { createListener: { key: encoded, transportProtocolType: "tcp" } } },
      }))
      const ciphertext = await encrypt(clientKey, nonce, request)
      const response = await this.exchange({ streamEncrypted: { _0: Buffer.from(ciphertext).toString("base64") } })
      const body = response?.streamEncrypted?._0
      if (typeof body !== "string") throw pairingError("RSD_PAIRING_REPLY")
      const reply = await crypto.chacha20Poly1305.decrypt({ key: toBuffer(serverKey), nonce: toBuffer(nonce) },
        toBuffer(new Uint8Array(Buffer.from(body, "base64"))))
      const port = JSON.parse(decoder.decode(reply))?.response?._1?.createListener?.port
      if (!Number.isInteger(port) || port <= 0 || port > 65535) throw pairingError("RSD_PAIRING_REPLY")
      return { port: port as number, key: this.secret }
    } finally {
      clientKey.fill(0)
      serverKey.fill(0)
    }
  }

  close() {
    this.secret.fill(0)
    return this.connection.close()
  }
}
