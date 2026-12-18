import type { AbortSignal } from "scripting"
import { AppConfig } from "../../constants/AppConfig"
import { downloadCleanupReady, getAppState, isDownloadOutputReserved, setAppState, type DownloadTaskDown } from "../../hooks/useAppsState"
import { notifyAppsFilesChanged, scanAppsFiles } from "../../utils/appsFilesStore"
import { downloadTaskKey, ipaPath, packageKey, zipPath } from "../../utils/downloadPaths"
import { hasTestFlightBuild, scannedTestFlightFingerprint } from "../../utils/testFlightPackage"
import { assertDownloadTaskAvailable, downloadManager, removeDownloadItems, startDownload } from "../downloadService"
import {
  assertDownloadGuidUnchanged, canRequestTestFlightBuild, isTestFlightAppCurrent, supportsTestFlightIPADownload,
  testFlightAccountKey as accountKey, TestFlightService, type TestFlightApp, type TestFlightBuild,
} from "../appleStore"
import { downloadMaterials, type DownloadMaterials } from "../../modules/DownloadMaterials"
import { createGlobalState } from "../../modules/createGlobalStateUtils"
import { downloadMaterialKey } from "../downloadMaterials"
import { tr } from "../../localization"
import { readStoreAccounts } from "../appleStore/runtime/storeAccounts"
import type { TestFlightEnvironment } from "../../types/TestFlightEnvironment"
import type { TestFlightUpdate } from "./testFlightUpdates"

export type { TestFlightApp, TestFlightBuild } from "../appleStore"
export type { TestFlightEnvironment } from "../../types/TestFlightEnvironment"
export {
  canRequestTestFlightBuild, isTestFlightAppCurrent, isTestFlightBuildExpired,
  supportsTestFlightIPADownload, onTestFlightSessionsChanged,
} from "../appleStore"
const compareVersion = (left: string, right: string) =>
  right.localeCompare(left, undefined, { numeric: true })

const compareBuild = (left: TestFlightBuild, right: TestFlightBuild) =>
  compareVersion(left.version, right.version) || compareVersion(left.number, right.number) ||
  compareVersion(left.id, right.id)

export const listTestFlightAccounts = () => readStoreAccounts().accounts.map(({ account }) => account)
export const testFlightAccountRevision = (account: string) => TestFlightService.accountRevision(account)

const pendingLogins = new Map<string, Promise<void>>()

export const loginTestFlight = async (account: string) => {
  const key = accountKey(account)
  const pending = pendingLogins.get(key)
  if (pending) return pending
  const credentials = readStoreAccounts().accounts.find(item => accountKey(item.account) === key)
  if (!credentials) throw new Error(tr("请先到「账号」页登录"))
  const operation = TestFlightService.login({ appleId: credentials.account, password: credentials.password })
    .finally(() => pendingLogins.delete(key))
  pendingLogins.set(key, operation)
  await operation
}

const selectTestFlightApps = (apps: TestFlightApp[]) => {
  const selected = new Map<string, TestFlightApp>()
  for (const app of apps) {
    if (!isTestFlightAppCurrent(app)) continue
    const previous = selected.get(app.id)
    if (previous && (supportsTestFlightIPADownload(previous) || !supportsTestFlightIPADownload(app))) continue
    const latest = app.latest ?? app.unavailableLatest
    selected.set(app.id, { ...app, latest })
  }
  const time = (app: TestFlightApp) => {
    const value = Date.parse(app.updatedAt ?? "")
    return Number.isFinite(value) ? value : -Infinity
  }
  return [...selected.values()].sort((left, right) =>
    (time(right) - time(left)) || left.name.localeCompare(right.name) || left.id.localeCompare(right.id))
}

export const readCachedTestFlightApps = async (account: string) => {
  const apps = await new TestFlightService(account).readCachedApps()
  return apps && selectTestFlightApps(apps)
}

export const listTestFlightApps = async (account: string, signal?: AbortSignal, refresh = false) =>
  selectTestFlightApps(await new TestFlightService(account).listApps(signal, refresh))

export const listTestFlightVersions = async (account: string, app: TestFlightApp) =>
  (await new TestFlightService(account).listVersions(app.id, app.platform)).sort(compareVersion)

export const listTestFlightBuilds = async (account: string, app: TestFlightApp, version: string) =>
  (await new TestFlightService(account).listBuilds(app.id, app.platform, version)).sort(compareBuild)

export const getTestFlightBuild = (account: string, app: TestFlightApp, build: TestFlightBuild) =>
  new TestFlightService(account).getBuildInfo(app.id, build.id)

export const resolveTestFlightDownloadBuild = (build: TestFlightBuild, details?: TestFlightBuild): TestFlightBuild => {
  if (!build.availabilityPending || details?.id !== build.id || !details.available || !details.size) return build
  const version = build.version || details.version
  const listExpiry = build.expiration ? Date.parse(build.expiration) : Infinity
  const detailExpiry = details.expiration ? Date.parse(details.expiration) : Infinity
  if (!version || !(Math.min(listExpiry, detailExpiry) > Date.now())) return build

  return {
    ...build,
    version,
    number: build.number || details.number,
    size: details.size,
    available: true,
    availabilityPending: undefined,
    expiration: listExpiry <= detailExpiry ? build.expiration : details.expiration,
  }
}

export const testFlightDownloadIdentity = (id: string, environment: TestFlightEnvironment, build?: TestFlightBuild) => ({
  id, tf: true as const, externalVersionId: build?.id, buildNumber: build?.number?.trim(),
  tfEnvironment: [environment],
})

export const canDirectlyInstallTestFlightBuild = (app: TestFlightApp, build: TestFlightBuild | undefined) =>
  !Device.isiOSAppOnMac && supportsTestFlightIPADownload(app) &&
  !!build?.id && !!build.number && !!build.version && canRequestTestFlightBuild(build, "default")

type DownloadPreparation = { signal?: AbortSignal; onStart?: () => void; controlExisting?: boolean }
const preparingStreams = createGlobalState(
  (state: Map<string, boolean>, change?: { type: "set"; key: string; preparing?: boolean }) => {
    if (!change) return state
    const next = new Map(state)
    if (change.preparing === undefined) next.delete(change.key)
    else next.set(change.key, change.preparing)
    return next
  },
  new Map<string, boolean>(),
)

export const useTestFlightStreamPreparation = preparingStreams.useSelector

export const enqueueTestFlightStream = async (account: string, app: TestFlightApp, build: TestFlightBuild,
  { controlExisting = false, signal }: { signal?: AbortSignal; controlExisting?: boolean } = {},
) => {
  if (!account.trim() || !app.bundleId || !/^\d+$/.test(app.id) ||
      !build.number.trim() || !canDirectlyInstallTestFlightBuild(app, build))
    throw new Error(tr("此 TestFlight 构建已不可下载"))
  signal?.throwIfAborted()
  const identity = { ...testFlightDownloadIdentity(app.id, "default", build),
    name: app.name, folder: AppConfig.file.folder, displayVersion: build.version }
  const key = downloadTaskKey(identity)
  if (preparingStreams.getState().has(key)) return
  const snapshot = getAppState(key)
  preparingStreams.dispatchState({ type: "set", key, preparing: !snapshot.down || snapshot.status === "completed" })
  try {
    await downloadCleanupReady
    signal?.throwIfAborted()
    assertDownloadTaskAvailable(key)
    const existing = getAppState(key)
    if (existing.down && existing.status !== "completed") {
      if (existing.down.installMode !== "stream")
        throw new Error(tr("此构建已有下载任务，请在「下载」页查看"))
      if (controlExisting && existing.status &&
          ["fetching", "downloading", "paused", "interrupted", "failed", "cancelled"].includes(existing.status))
        startDownload(key, existing.down)
      return
    }
    if (!preparingStreams.getState().get(key)) preparingStreams.dispatchState({ type: "set", key, preparing: true })
    const descriptor = await new TestFlightService(account).getDownloadInfo(app, build, "default", signal)
    signal?.throwIfAborted()
    assertDownloadTaskAvailable(key)
    const current = getAppState(key)
    if ((current.status === "deleted" && existing.status !== "deleted") ||
        (current.down && current.status !== "completed"))
      throw new Error(tr("下载任务或输出已改变，未创建 TestFlight 任务"))
    assertDownloadGuidUnchanged(descriptor.guid, tr("设备 GUID 已改变，未创建 TestFlight 任务"))
    const down: DownloadTaskDown = {
      ...identity, ipaFileKey: `${packageKey(identity)}_${identity.buildNumber}_default`,
      bundleId: app.bundleId, icon: app.icon, accountEmail: account, installMode: "stream",
      url: "", totalSize: descriptor.totalSize,
    }
    setAppState(key, { down, status: "fetching" })
    try {
      startDownload(key, down, true, descriptor)
    } catch (error) {
      setAppState(key, { status: "failed", errorMessage: error instanceof Error ? error.message : String(error) })
      throw error
    }
  } finally {
    preparingStreams.dispatchState({ type: "set", key })
  }
}

export const enqueueTestFlightUpdates = async (updates: TestFlightUpdate[], currentAccount?: string,
  packageEnvironment?: TestFlightEnvironment) => {
  const outcomes = await Promise.allSettled(updates.map(async ({ app, installedAccount, downloadOptions }) => {
    const candidates = packageEnvironment === "iphone" ? downloadOptions.filter(option => option.iphoneCompatible) : downloadOptions
    const findOwner = (preferred?: string | null) => {
      const key = preferred && accountKey(preferred)
      return key ? candidates.find(({ account }) => accountKey(account) === key) : undefined
    }
    const owner = findOwner(installedAccount) ?? findOwner(currentAccount) ?? candidates[0]
    if (!owner) throw new Error(tr("此 TestFlight 构建已不可下载"))
    if (packageEnvironment === undefined) {
      await enqueueTestFlightStream(owner.account, app, app.latest)
      return
    }
    const key = downloadTaskKey(testFlightDownloadIdentity(app.id, "default", app.latest))
    const active = getAppState(key)
    if (preparingStreams.getState().has(key) ||
        (active.down?.installMode === "stream" && active.status !== "completed" && active.status !== "deleted")) return
    await installTestFlightBuild(owner.account, app, app.latest, packageEnvironment, { controlExisting: false })
  }))
  return outcomes.filter(outcome => outcome.status === "rejected").length
}

const matchesOwner = (down: DownloadTaskDown, account: string) =>
  !!down.accountEmail && accountKey(down.accountEmail) === accountKey(account)

export const removeTestFlightDownload = async ({ account, appId, environment, build }: {
  account: string; appId: string; environment: TestFlightEnvironment; build?: TestFlightBuild
}) => {
  if (!build?.id || !build.number?.trim()) return false
  const key = downloadTaskKey(testFlightDownloadIdentity(appId, environment, build))
  const { down, status } = getAppState(key)
  if (!down?.tf || !matchesOwner(down, account) ||
      !status || status === "completed" || status === "deleted") return false
  await removeDownloadItems([{
    id: key, source: "task", appId, appKey: packageKey(down), taskKey: key, status,
    tf: true, externalVersionId: down.externalVersionId, buildNumber: down.buildNumber,
    tfEnvironment: down.tfEnvironment, accountEmail: down.accountEmail, installMode: down.installMode,
  }])
  return true
}

const savingDownloads = new Set<string>()

export const installTestFlightBuild = async (
  account: string, app: TestFlightApp, build: TestFlightBuild, environment: TestFlightEnvironment,
  preparation?: DownloadPreparation,
) => {
  if (!supportsTestFlightIPADownload(app)) throw new Error(tr("当前仅支持下载 iOS 格式的 Beta 包"))
  if (typeof build.id !== "string" || !build.id.trim())
    throw new Error(tr("TestFlight 构建缺少版本 ID，未创建下载任务"))
  if (!/^\d+$/.test(app.id) || !build.version || !app.name || /[\\/\x00-\x1f]/.test(`${app.name}${build.version}`))
    throw new Error(tr("TestFlight 构建的文件名无效"))
  const buildNumber = build.number?.trim()
  if (!buildNumber || /[\\/\x00-\x1f]/.test(buildNumber))
    throw new Error(tr("TestFlight 构建缺少有效的构建号，未创建下载任务"))
  const identity = {
    ...testFlightDownloadIdentity(app.id, environment, build),
    name: app.name, folder: AppConfig.file.folder, displayVersion: build.version,
  }
  const ipaFileKey = `${packageKey(identity)}_${buildNumber}_${identity.tfEnvironment.join("-")}`
  const key = downloadTaskKey(identity)
  await downloadCleanupReady
  preparation?.signal?.throwIfAborted()
  assertDownloadTaskAvailable(key)
  const active = getAppState(key)
  if (preparation?.controlExisting === false && active.down && active.status !== "completed" && active.status !== "deleted") return
  if (active.down?.installMode === "stream") throw new Error(tr("此构建已有下载任务，请在「下载」页查看"))
  const existing = active.down?.tf && matchesOwner(active.down, account)
    ? active.down : undefined
  if (existing && active.status === "fetching") {
    downloadManager.findTaskById(key)?.cancel()
    return
  }
  if (existing && active.status &&
      ["downloading", "queued", "cancelled", "failed"].includes(active.status)) {
    startDownload(key, existing)
    return
  }
  if (active.down && active.status !== "completed") {
    if (!matchesOwner(active.down, account))
      throw new Error(tr("此构建有其他账号的下载任务，请先在「下载」页处理"))
    return
  }
  const signal = preparation?.signal
  signal?.throwIfAborted()
  preparation?.onStart?.()
  const target = ipaPath({ ...identity, ipaFileKey })
  const files = await scanAppsFiles()
  signal?.throwIfAborted()
  const installed = Object.values(files).find(file => file.tf && scannedTestFlightFingerprint(file) === key)
  if (installed) {
    notifyAppsFilesChanged()
    return installed.path
  }
  if (!canRequestTestFlightBuild(build, environment)) throw new Error(tr("此 TestFlight 构建已不可下载"))
  const descriptor = await new TestFlightService(account).getDownloadInfo(app, build, environment, signal)
  signal?.throwIfAborted()
  const occupied = (path: string) => FileManager.existsSync(path) || isDownloadOutputReserved(path, key)
  const { url, totalSize, dpInfo, guid, sinf, iTunesMetadata } = descriptor
  assertDownloadGuidUnchanged(guid, tr("设备 GUID 已改变，未保存 TestFlight 下载材料"))
  const down: DownloadTaskDown = {
    ...identity, buildNumber, ipaFileKey, url, totalSize,
    bundleId: app.bundleId, icon: app.icon, accountEmail: account,
  }
  const outputPath = target
  const alreadyPublished = FileManager.existsSync(outputPath) && await hasTestFlightBuild(down, outputPath)
  signal?.throwIfAborted()
  assertDownloadTaskAvailable(key)
  const current = getAppState(key)
  if (current.down && current.status !== "completed")
    throw new Error(tr("此构建已有下载任务，请在「下载」页查看"))
  if (alreadyPublished) {
    notifyAppsFilesChanged()
    return outputPath
  }
  if (occupied(outputPath)) throw new Error(tr("已有同名 TestFlight IPA，请先移走旧文件"))
  const partialPath = zipPath(down)
  if (FileManager.existsSync(partialPath)) throw new Error(tr("已有同名临时 ZIP，请先移走旧文件"))
  if (savingDownloads.has(key)) throw new Error(tr("此构建正在保存下载材料，请稍后查看"))
  const validateSavedDownload = () => {
    signal?.throwIfAborted()
    assertDownloadTaskAvailable(key)
    const latest = getAppState(key)
    if ((latest.status === "deleted" && current.status !== "deleted") ||
        (latest.down && latest.status !== "completed") || occupied(outputPath) || FileManager.existsSync(partialPath))
      throw new Error(tr("下载任务或输出已改变，未创建 TestFlight 任务"))
    assertDownloadGuidUnchanged(guid, tr("设备 GUID 已改变，未创建 TestFlight 任务"))
  }
  savingDownloads.add(key)
  await saveAndStartDownload(key, down, { dpInfo, sinf, metadata: iTunesMetadata ? JSON.stringify(iTunesMetadata) : null }, validateSavedDownload)
    .finally(() => savingDownloads.delete(key))
}

const saveAndStartDownload = async (
  key: string, down: DownloadTaskDown, materials: DownloadMaterials, validate: () => void,
) => {
  const materialKey = downloadMaterialKey(down)
  if (!materialKey) throw new Error(tr("TestFlight 任务缺少账号或构建信息"))
  await downloadMaterials.put(materialKey, materials)
  try {
    validate()
  } catch (error) {
    await downloadMaterials.remove(materialKey)
    throw error
  }
  setAppState(key, { down, status: "fetching", localPath: undefined, localSize: 0, errorMessage: undefined })
  try {
    startDownload(key, down)
  } catch (error) {
    setAppState(key, { status: "failed", errorMessage: error instanceof Error ? error.message : String(error) })
    throw error
  }
}
