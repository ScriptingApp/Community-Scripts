import { AppConfig, defaultConfig, plistServerOptions, reloadPersistedConfig, type AppConfigType } from "../constants/AppConfig"
import { AppResources } from "../constants/AppResources"
import { readLocalResource, writeLocalResource, type ResettableLocalResourceName } from "../utils/localAppResources"
import { invalidateStoreAccountOperations } from "./appleStore/domains/AuthService"
import { accountIdentifier, isStoreAccounts } from "./appleStore/runtime/storeAccounts"
import { isTestFlightSessions } from "./appleStore/runtime/testFlight/sessionStorage"
import { invalidatePendingTestFlightLogins, notifyTestFlightAccountsChanged } from "./appleStore/runtime/testFlight/sessions"
import { tr } from "../localization"

const snapshotKey = AppResources.configurationSyncSnapshot
const restoreKey = AppResources.configurationSyncRestore
const syncOptions = { synchronizable: true } as const
const schemaVersion = 3
export const unknownConfigurationDevice = "未知设备"

const syncResources = [
  "appleStoreMac",
  "appleStoreAmdState",
  "appleStoreAccounts",
  "testFlightLogin",
  "testFlightDownloadClientId",
  "kbsyncCache",
  "sapSignCache",
  "downloadConfig",
] as const satisfies readonly ResettableLocalResourceName[]

const configGroups = ["download", "notification", "appearance", "experimental", "install"] as const
type SyncConfig = Pick<AppConfigType, (typeof configGroups)[number]>
type SyncResourceName = (typeof syncResources)[number]
type LocalKey = (typeof AppResources)[SyncResourceName] | typeof restoreKey
type SnapshotMetadata = { device: string; backedUpAt: number }
type ConfigurationRestore = { device: string; restoredAt: number }

export class ConfigurationSyncError extends Error {}

const invalidSnapshot = () => new ConfigurationSyncError(tr("存档内容不完整或版本不兼容"))
const object = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw invalidSnapshot()
  return value as Record<string, unknown>
}
const string = (value: unknown): string => {
  if (typeof value !== "string") throw invalidSnapshot()
  return value
}
const nonempty = (value: unknown) => {
  const result = string(value)
  if (!result.trim()) throw invalidSnapshot()
  return result
}
const boolean = (value: unknown): boolean => {
  if (typeof value !== "boolean") throw invalidSnapshot()
  return value
}
const match = (value: unknown, pattern: RegExp) => {
  const result = string(value)
  if (!pattern.test(result)) throw invalidSnapshot()
  return result
}
const parseJSON = (raw: string): unknown => {
  try {
    return JSON.parse(raw)
  } catch {
    throw invalidSnapshot()
  }
}
const limit = (value: unknown, max: number) => {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > max) throw invalidSnapshot()
  return value
}

const syncConfig = (value: unknown): SyncConfig => {
  const config = object(value)
  const download = object(config.download)
  const notification = object(config.notification)
  const install = object(config.install)
  const method = install.method
  const plistServer = plistServerOptions.find(option => option.url === install.plistServer)?.url
  if ((method !== "loopback" && method !== "itms-services") || !plistServer) throw invalidSnapshot()

  return {
    download: {
      maxTaskCount: limit(download.maxTaskCount, defaultConfig.download.maxTaskCount),
      maxDownloadingCount: limit(download.maxDownloadingCount, defaultConfig.download.maxDownloadingCount),
    },
    notification: {
      downloadSuccess: boolean(notification.downloadSuccess),
      downloadFailed: boolean(notification.downloadFailed),
      serverNotification: boolean(notification.serverNotification),
    },
    appearance: { appIconAccent: boolean(object(config.appearance).appIconAccent) },
    experimental: { sapSignCache: boolean(object(config.experimental).sapSignCache) },
    install: { method, plistServer },
  }
}

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

const readIdentity = (resources: Record<string, unknown>) => {
  const guid = resources.appleStoreMac === null ? null
    : match(resources.appleStoreMac, /^(?:[0-9a-f]{12}|[0-9a-f]{2}(?::[0-9a-f]{2}){5})$/i)
  const clientId = resources.testFlightDownloadClientId === null ? null
    : match(resources.testFlightDownloadClientId, /^[a-f0-9]{40}$/)
  const amd = resources.appleStoreAmdState === null ? null : string(resources.appleStoreAmdState)
  if (amd !== null) {
    const state = object(parseJSON(amd))
    const hostUUID = match(state.hostUUID, uuid)
    if (state.version !== 1 || state.guid !== guid || !/^[0-9A-F]{12}$/.test(guid ?? "") ||
        object(state.filesystem).hostUUID !== hostUUID) throw invalidSnapshot()
  }

  const storeAccounts = resources.appleStoreAccounts
  if (storeAccounts !== null && (!isStoreAccounts(storeAccounts) || (storeAccounts.accounts.length && !guid)))
    throw invalidSnapshot()
  const testFlightSessions = resources.testFlightLogin
  if (testFlightSessions !== null && !isTestFlightSessions(testFlightSessions, guid)) throw invalidSnapshot()
  const storeRows = storeAccounts?.accounts ?? []
  const testFlightRows = testFlightSessions?.sessions ?? []
  const savedAccounts = new Set(storeRows.map(row => accountIdentifier(row.account)))
  if (testFlightRows.some(row => !savedAccounts.has(accountIdentifier(row.account)))) throw invalidSnapshot()

  const kbsync = resources.kbsyncCache === null ? {} : object(resources.kbsyncCache)
  const normalizedGuid = guid?.replace(/:/g, "").toUpperCase()
  const matchingDSIDs = new Set([...storeRows.map(row => row.dsPersonId), ...testFlightRows.map(row => row.dsId)])
  const matchingKbsync = Object.fromEntries(Object.entries(kbsync).filter(([key]) => {
    const [entryGuid, dsid, extra] = key.split(":")
    return normalizedGuid !== undefined && entryGuid === normalizedGuid &&
      extra === undefined && typeof dsid === "string" && matchingDSIDs.has(dsid)
  }).map(([key, value]) => [key, nonempty(value)]))
  const sap = resources.sapSignCache === null ? {} : object(resources.sapSignCache)
  const signatures = Object.fromEntries(Object.entries(sap)
    .map(([key, value]) => [match(key, /^[a-f0-9]{32}$/i), nonempty(value)]))

  return {
    appleStoreMac: guid,
    appleStoreAmdState: amd,
    appleStoreAccounts: storeAccounts,
    testFlightLogin: testFlightSessions,
    testFlightDownloadClientId: clientId,
    kbsyncCache: matchingKbsync,
    sapSignCache: signatures,
  } satisfies Record<Exclude<SyncResourceName, "downloadConfig">, unknown>
}

const isTimestamp = (value: unknown): value is number =>
  typeof value === "number" && value > 0 && Number.isFinite(new Date(value).getTime())

const readMetadata = (snapshot: Record<string, unknown>): SnapshotMetadata => {
  if (snapshot.schemaVersion !== schemaVersion || Object.keys(snapshot).length !== 4 ||
      !Object.hasOwn(snapshot, "resources")) throw invalidSnapshot()
  const device = nonempty(snapshot.device)
  const backedUpAt = snapshot.backedUpAt
  if (device.length > 100 || /[\r\n\0]/.test(device) || !isTimestamp(backedUpAt)) throw invalidSnapshot()
  return { device, backedUpAt }
}

export const getLastConfigurationRestore = (): ConfigurationRestore | null => {
  try {
    const { device, restoredAt } = object(readLocalResource(restoreKey))
    return typeof device === "string" && device && isTimestamp(restoredAt) ? { device, restoredAt } : null
  } catch {
    return null
  }
}

export const getConfigurationSyncStatus = () => {
  const raw = Keychain.get(snapshotKey, syncOptions)
  if (raw == null) return { available: false, metadata: null }
  try {
    return { available: true, metadata: readMetadata(object(parseJSON(raw))) }
  } catch {
    return { available: true, metadata: null }
  }
}

export const backupConfiguration = () => {
  const resources = Object.fromEntries(syncResources.map(name => [name, readLocalResource(AppResources[name])]))
  const model: unknown = Reflect.get(Device, "hardwareModel")
  const hardwareModel = typeof model === "string" ? model.trim() : ""
  const device = hardwareModel || (Device.isiOSAppOnMac ? "Mac" : Device.model?.trim()) || unknownConfigurationDevice
  const metadata = { device, backedUpAt: Date.now() }
  const snapshot = JSON.stringify({
    schemaVersion,
    ...metadata,
    resources: { ...readIdentity(resources), downloadConfig: syncConfig(resources.downloadConfig) },
  })
  if (!Keychain.set(snapshotKey, snapshot, { ...syncOptions, accessibility: "unlocked" }))
    throw new ConfigurationSyncError(tr("无法保存备份，请检查 iCloud 钥匙串后重试"))
}

const rollbackResource = (key: LocalKey, previous: unknown) => {
  try {
    return JSON.stringify(readLocalResource(key)) === JSON.stringify(previous) || writeLocalResource(key, previous)
  } catch {
    return false
  }
}

export const restoreConfiguration = () => {
  const raw = Keychain.get(snapshotKey, syncOptions)
  if (raw == null) throw new ConfigurationSyncError(tr("本机暂未读取到云端存档"))
  const snapshot = object(parseJSON(raw))
  const { device } = readMetadata(snapshot)
  const resources = object(snapshot.resources)
  if (Object.keys(resources).length !== syncResources.length) throw invalidSnapshot()
  for (const name of syncResources) {
    if (!Object.hasOwn(resources, name)) throw invalidSnapshot()
  }
  const identity = readIdentity(resources)
  const restored = {
    ...identity,
    testFlightLogin: identity.testFlightLogin && { ...identity.testFlightLogin,
      sessions: identity.testFlightLogin.sessions.map(session => ({ ...session, generation: UUID.string() })) },
    downloadConfig: { ...AppConfig, ...syncConfig(resources.downloadConfig) },
  }
  const changes = syncResources.map(name => ({
    key: AppResources[name], previous: readLocalResource(AppResources[name]), next: restored[name],
  }))
  const previousRestore = readLocalResource(restoreKey)
  const attempted: { key: LocalKey; previous: unknown }[] = []
  let lastRestore: ConfigurationRestore

  try {
    for (const change of changes) {
      attempted.push(change)
      if (!writeLocalResource(change.key, change.next)) throw new Error(tr("无法写入本机"))
    }
    lastRestore = { device, restoredAt: Date.now() }
    attempted.push({ key: restoreKey, previous: previousRestore })
    if (!writeLocalResource(restoreKey, lastRestore)) throw new Error(tr("无法写入恢复记录"))
  } catch {
    const rolledBack = attempted.reverse().map(({ key, previous }) => rollbackResource(key, previous)).every(Boolean)
    throw new ConfigurationSyncError(rolledBack ? tr("恢复失败，本机数据未更改") : tr("恢复失败，部分本机数据未能还原"))
  }
  invalidateStoreAccountOperations()
  invalidatePendingTestFlightLogins()
  reloadPersistedConfig(configGroups)
  notifyTestFlightAccountsChanged()
  return lastRestore
}

export const clearConfigurationBackup = () => {
  if (Keychain.get(snapshotKey, syncOptions) == null) return
  if (!Keychain.remove(snapshotKey, syncOptions)) throw new ConfigurationSyncError(tr("无法清除云端存档，请重试"))
}
