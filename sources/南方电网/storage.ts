import { KEYCHAIN_TOKEN_KEY, STORAGE_KEY, WIDGET_CACHE_KEY } from "./constants"
import type { StoredSettings, WidgetData } from "./types"

const defaultSettings: StoredSettings = {
  loginChannel: "app",
  paymentNumber: "",
  selectedAccount: null,
  linkedAccounts: [],
  customerNumber: null,
  lastSyncAt: null,
}

export function readSettings(): StoredSettings {
  const saved = Storage.get<StoredSettings>(STORAGE_KEY)
  return {
    ...defaultSettings,
    ...saved,
  }
}

export function saveSettings(settings: StoredSettings) {
  Storage.set(STORAGE_KEY, settings)
}

export function patchSettings(patch: Partial<StoredSettings>) {
  saveSettings({
    ...readSettings(),
    ...patch,
  })
}

export function getAuthToken() {
  return Keychain.get(KEYCHAIN_TOKEN_KEY)
}

export function setAuthToken(token: string) {
  Keychain.set(KEYCHAIN_TOKEN_KEY, token)
}

export function clearAuthToken() {
  Keychain.remove(KEYCHAIN_TOKEN_KEY)
}

export function clearAllSettings() {
  Storage.remove(STORAGE_KEY)
  Storage.remove(WIDGET_CACHE_KEY)
  clearAuthToken()
}

export function readWidgetCache() {
  return Storage.get<WidgetData>(WIDGET_CACHE_KEY) ?? null
}

export function saveWidgetCache(data: WidgetData) {
  Storage.set(WIDGET_CACHE_KEY, data)
}
