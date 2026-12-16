import { AppResources } from "../../../constants/AppResources"
import type { AmdIdentity, AmdState } from "../../../web-sap-signer"
import { tr } from "../../../localization"

const stateKey = AppResources.appleStoreAmdState
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const revalidate = () => new Error(tr("商店设备验证状态不可用，请重新登录验证"))

const readPairedState = (): AmdState | null => {
  const raw = Keychain.get(stateKey)
  if (!raw) return null
  try {
    const state = JSON.parse(raw) as AmdState
    if (state.version !== 1 || !/^[0-9A-F]{12}$/.test(state.guid) ||
        !uuid.test(state.hostUUID) || state.filesystem?.hostUUID !== state.hostUUID)
      throw revalidate()
    return state
  } catch {
    throw revalidate()
  }
}

const currentGuidMatches = (guid: string) =>
  Storage.get<string>(AppResources.appleStoreMac) === guid

export const storeAmdIdentity = (guid: string, allowUnpaired = false): AmdIdentity => {
  if (!currentGuidMatches(guid)) throw revalidate()
  const state = readPairedState()
  if (state?.guid === guid) return { guid, hostUUID: state.hostUUID }
  if (state || !allowUnpaired) throw revalidate()
  return { guid, hostUUID: UUID.string().toLowerCase() }
}

export const readStoreAmdState = (identity: AmdIdentity): AmdState | null => {
  if (!currentGuidMatches(identity.guid)) throw revalidate()
  const state = readPairedState()
  if (state && (state.guid !== identity.guid || state.hostUUID !== identity.hostUUID))
    throw revalidate()
  return state
}

export const saveStoreAmdState = (identity: AmdIdentity, next: AmdState) => {
  readStoreAmdState(identity)
  if (next.version !== 1 || next.guid !== identity.guid || next.hostUUID !== identity.hostUUID ||
      next.filesystem?.hostUUID !== identity.hostUUID)
    throw revalidate()
  if (!Keychain.set(stateKey, JSON.stringify(next))) throw new Error(tr("无法保存商店设备验证状态"))
}
