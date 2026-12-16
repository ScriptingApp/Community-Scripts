import type {
  KeychainResourceKey,
  RegisteredResourceKey,
  RegisteredDatabaseResourceKey,
  StorageResourceKey,
} from "../constants/AppResources"
import type { AppResources, ResettableResources } from "../constants/AppResources"

type LocalResourceKey = Exclude<RegisteredResourceKey,
  RegisteredDatabaseResourceKey | typeof AppResources.configurationSyncSnapshot>

export type ResettableLocalResourceName = {
  [Name in (typeof ResettableResources)[number]]: (typeof AppResources)[Name] extends LocalResourceKey ? Name : never
}[(typeof ResettableResources)[number]]

const isStorageKey = (key: StorageResourceKey | KeychainResourceKey): key is StorageResourceKey =>
  key.startsWith("storage_")

export const readLocalResource = (key: LocalResourceKey): unknown =>
  isStorageKey(key) ? Storage.get(key) ?? null : Keychain.get(key) ?? null

export const clearLocalResource = (key: LocalResourceKey) =>
  isStorageKey(key) ? Storage.remove(key) : Keychain.remove(key)

export const writeLocalResource = (key: LocalResourceKey, value: unknown) => {
  if (value === null) {
    clearLocalResource(key)
    return readLocalResource(key) === null
  }
  if (isStorageKey(key)) return Storage.set(key, value)
  return typeof value === "string" && Keychain.set(key, value)
}
