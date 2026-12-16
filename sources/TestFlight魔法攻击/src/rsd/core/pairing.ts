import { fromHex, toHex } from "./bytes"
export interface PairingRecord {
  identifier: string;
  privateKey: Uint8Array;
  publicKey: Uint8Array;
  altIrk: Uint8Array;
  hostAltIrk?: Uint8Array;
  deviceName: string;
  deviceUDID: string;
}
interface StoredRecord {
  identifier: string;
  privateKey: string;
  publicKey: string;
  altIrk: string;
  hostAltIrk?: string;
  deviceName: string;
  deviceUDID: string;
}
const KEY: string = "testflight_relay_pairing_v1"
export const loadPairing = (): PairingRecord | null => {
  const raw: string | null = Keychain.get(KEY)
  if (!raw)
    return null
  const data: StoredRecord = JSON.parse(raw) as StoredRecord
  const record: PairingRecord = {
    identifier: data.identifier,
    privateKey: fromHex(data.privateKey), publicKey: fromHex(data.publicKey),
    altIrk: fromHex(data.altIrk), hostAltIrk: data.hostAltIrk ? fromHex(data.hostAltIrk) : undefined,
    deviceName: data.deviceName, deviceUDID: data.deviceUDID,
  }
  if (!record.identifier || record.privateKey.length !== 32 || record.publicKey.length !== 32 || record.altIrk.length !== 16) {
    record.privateKey.fill(0)
    throw new Error("保存的配对记录不完整，请删除后重新配对")
  }
  return record
}
export const savePairing = (record: PairingRecord): void => {
  const data: StoredRecord = {
    identifier: record.identifier, privateKey: toHex(record.privateKey),
    publicKey: toHex(record.publicKey), altIrk: toHex(record.altIrk),
    hostAltIrk: record.hostAltIrk ? toHex(record.hostAltIrk) : undefined,
    deviceName: record.deviceName, deviceUDID: record.deviceUDID,
  }
  if (!Keychain.set(KEY, JSON.stringify(data)))
    throw new Error("配对记录保存失败")
}
export const deletePairing = (): void => {
  Keychain.remove(KEY)
  if (Keychain.contains(KEY))
    throw new Error("配对记录未删除，请解锁设备后重试")
}
