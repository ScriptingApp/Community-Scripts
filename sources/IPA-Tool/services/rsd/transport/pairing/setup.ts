import type { RSDConnection } from "../connection"
import type { PairingCredentials } from "./wire"
import { asBuffer, combine, decode, decrypt, derive, encrypt, utf8 } from "./crypto"
import { PairingFrames } from "./frames"
import { decodePairingInfo, encodePairingInfo } from "./opack"
import { createPairingSrp } from "./srp"
import { decodeTLV, encodeTLV } from "./tlv"

export type PairableIdentity = {
  identifier: string
  name: string
  model: string
  altIrk: Uint8Array
}

const event = (fields: [number, Uint8Array][]) => ({
  event: { _0: { pairingData: { _0: {
    data: Buffer.from(encodeTLV(...fields)).toString("base64"), kind: "setupManualPairing", startNewSession: false,
  } } } },
})

const receiveState = async (frames: PairingFrames, state: number) => {
  const reply = (await frames.receive())?.event?._0
  if (reply?.pairingRejectedWithError !== undefined) throw new Error("RSD_PAIRING_REJECTED")
  const encoded = reply?.pairingData?._0
  if (encoded?.kind !== "setupManualPairing" || typeof encoded.data !== "string") throw new Error("RSD_PAIRING_REPLY")
  const fields = decodeTLV(new Uint8Array(Buffer.from(encoded.data, "base64")))
  if (fields.has(7)) throw new Error("RSD_PAIRING_REJECTED")
  const received = fields.get(6)
  if (received && (received.length !== 1 || received[0] !== state)) throw new Error("RSD_PAIRING_REPLY")
  return fields
}

const required = (fields: Map<number, Uint8Array>, tag: number, length?: number) => {
  const value = fields.get(tag)
  if (!value?.length || (length !== undefined && value.length !== length)) throw new Error("RSD_PAIRING_REPLY")
  return value
}

const signHost = async (identity: PairableIdentity, sessionKey: Uint8Array) => {
  const pair = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"])
  const publicKey = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey))
  const exported = await crypto.subtle.exportKey("pkcs8", pair.privateKey)
  if (!(exported instanceof ArrayBuffer)) throw new Error("RSD_PAIRING_REPLY")
  const privateKey = new Uint8Array(exported)
  const signing = await derive(sessionKey, "Pair-Setup-Accessory-Sign-Info", utf8("Pair-Setup-Accessory-Sign-Salt"))
  try {
    const identifier = utf8(identity.identifier)
    if (publicKey.length !== 32 || privateKey.length !== 48) throw new Error("RSD_PAIRING_REPLY")
    const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", pair.privateKey,
      asBuffer(combine(signing, identifier, publicKey))))
    const info = encodePairingInfo({
      altIRK: identity.altIrk, btAddr: "11:22:33:44:55:66",
      mac: Uint8Array.of(0x11, 0x22, 0x33, 0x44, 0x55, 0x66), remotepairing_serial_number: "AAAAAAAAAAAA",
      accountID: identity.identifier, model: identity.model, name: identity.name,
    })
    return { privateKey: Buffer.from(privateKey.subarray(16)).toString("hex"),
      payload: encodeTLV([1, identifier], [3, publicKey], [10, signature], [17, info]) }
  } finally {
    signing.fill(0)
    privateKey.fill(0)
  }
}

const verifyPeer = async (sessionKey: Uint8Array, encrypted: Uint8Array, encryptionKey: Uint8Array) => {
  const plaintext = await decrypt(encryptionKey, "PS-Msg05", encrypted)
  const signing = await derive(sessionKey, "Pair-Setup-Controller-Sign-Info", utf8("Pair-Setup-Controller-Sign-Salt"))
  try {
    const fields = decodeTLV(plaintext)
    const identifier = required(fields, 1)
    const publicKey = required(fields, 3, 32)
    const signature = required(fields, 10, 64)
    const key = await crypto.subtle.importKey("raw", asBuffer(publicKey), "Ed25519", false, ["verify"])
    const verified = await crypto.subtle.verify("Ed25519", key, asBuffer(signature),
      asBuffer(combine(signing, identifier, publicKey)))
    if (!verified) throw new Error("RSD_PAIRING_REJECTED")
    const info = fields.get(17)
    const altIrk = info && decodePairingInfo(info).altIRK
    if (altIrk !== undefined && (!(altIrk instanceof Uint8Array) || altIrk.length !== 16))
      throw new Error("RSD_PAIRING_REPLY")
    decode(identifier)
    return altIrk ? Buffer.from(altIrk).toString("hex") : undefined
  } finally {
    plaintext.fill(0)
    signing.fill(0)
  }
}

export const acceptPairing = async (connection: RSDConnection, identity: PairableIdentity): Promise<PairingCredentials> => {
  const frames = new PairingFrames(connection)
  const request = await frames.receive()
  const handshake = request?.request?._0?.handshake?._0
  const requestId = request?.request?.identifier ?? request?.request?.requestIdentifier ?? 0
  if (!handshake || handshake.hostOptions?.attemptPairVerify === true ||
      !Number.isSafeInteger(requestId) || requestId < 0) throw new Error("RSD_PAIRING_REPLY")
  const version = handshake.wireProtocolVersion
  await frames.send({ response: { forRequestIdentifier: requestId, _1: { handshake: { _0: {
    wireProtocolVersion: Number.isSafeInteger(version) && version >= 17 ? Math.min(version, 26) : 26,
    minimumSupportedWireProtocolVersion: 8,
    deviceOptions: {
      allowsPairSetup: true, allowsPinlessPairing: true, allowsIncomingTunnelConnections: false,
      allowsUpgradeOfLockdownPairings: false, allowsSharingSensitiveInfo: false,
    },
    peerDeviceInfo: {
      udid: "", deviceKVSIncludesSensitiveInfo: false, identifier: "", name: identity.name, model: identity.model,
    },
  } } } } })
  await receiveState(frames, 1)
  const srp = await createPairingSrp()
  let sessionKey: Uint8Array | undefined
  let encryptionKey: Uint8Array | undefined
  try {
    await frames.send(event([[6, Uint8Array.of(2)], [2, srp.salt], [3, srp.publicKey]]))
    const third = await receiveState(frames, 3)
    const verified = await srp.verify(required(third, 3), required(third, 4, 64))
    sessionKey = verified.sessionKey
    await frames.send(event([[6, Uint8Array.of(4)], [4, verified.proof]]))
    const fifth = await receiveState(frames, 5)
    encryptionKey = await derive(sessionKey, "Pair-Setup-Encrypt-Info", utf8("Pair-Setup-Encrypt-Salt"))
    const altIrk = await verifyPeer(sessionKey, required(fifth, 5), encryptionKey)
    const host = await signHost(identity, sessionKey)
    const encrypted = await encrypt(encryptionKey, "PS-Msg06", host.payload)
    host.payload.fill(0)
    await frames.send(event([[6, Uint8Array.of(6)], [5, encrypted]]))
    return { identifier: identity.identifier, privateKey: host.privateKey, ...(altIrk && { altIrk }) }
  } finally {
    srp.close()
    sessionKey?.fill(0)
    encryptionKey?.fill(0)
  }
}
