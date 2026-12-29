import { Path } from "scripting"
import { AppConfig } from "../constants/AppConfig"
import { getAllAppsByIds, putMeta, remove as removeApp } from "../modules/AppDB"
import { EventBus } from "../modules/EventBus"
import type { TestFlightEnvironment } from "../types/TestFlightEnvironment"
import { extractAndParsePlist } from "./extractPlist"
import { hasTestFlightMarker, readTestFlightMainApp, scannedTestFlightFingerprint, testFlightIdentityFromInfo } from "./testFlightPackage"
import { readTestFlightPackageIcon } from "./testFlightPackageIcon"
import { invalidateStartupDownloadDirectory, readDownloadDirectory } from "./downloadDirectory"
import { tr } from "../localization"

export interface AppFileInfo {
  name: string
  path: string
  displayVersion: string
  size: number
  icon: string | null | undefined
  bundleId: string
  fileName: string
  accountEmail?: string
  tf?: boolean
  tfAppId?: string
  buildNumber?: string
  externalVersionId?: string
  tfEnvironment?: readonly TestFlightEnvironment[]
  fileStamp?: string
}

export type AppsFilesState = Record<string, AppFileInfo>

const appsFilesBus = new EventBus()
const APPS_FILES_CHANGED = "appsFilesChanged"

export const onAppsFilesChanged = (cb: () => void) => {
  appsFilesBus.on(APPS_FILES_CHANGED, cb)
  return () => { appsFilesBus.off(APPS_FILES_CHANGED, cb) }
}

export const notifyAppsFilesChanged = () => {
  invalidateStartupDownloadDirectory()
  appsFilesBus.emit(APPS_FILES_CHANGED)
}

interface ITunesMetadata {
  bundleDisplayName: string
  bundleShortVersionString: string
  softwareIcon57x57URL: string
  softwareVersionBundleId: string
  appleId?: string
  [key: string]: any
}

interface InfoPlist {
  CFBundleName: string
  CFBundleIdentifier: string
  CFBundleVersion: string
  icon: undefined
  [key: string]: any
}

type AppMeta = {
  name: string
  displayVersion: string
  bundleId: string
  icon: string | null | undefined
  accountEmail?: string
  testFlight?: TestFlightFileMeta
}

type TestFlightFileMeta = Pick<AppFileInfo, "tf" | "tfAppId" | "externalVersionId" | "tfEnvironment" | "buildNumber">

const parseITunesMetadata = async (archive: Archive): Promise<AppMeta | null> => {
  const data = await new Promise<ITunesMetadata | null>(resolve => {
    extractAndParsePlist<ITunesMetadata>(archive, "iTunesMetadata.plist", resolve).catch(() => resolve(null))
  })
  if (!data) return null
  const mainApp = hasTestFlightMarker(data) ? await readTestFlightMainApp(archive) : undefined
  const metadataIcon = data.softwareIcon57x57URL
  const icon = mainApp && (typeof metadataIcon !== "string" || !/^https?:\/\//i.test(metadataIcon))
    ? await readTestFlightPackageIcon(archive, mainApp.path, mainApp.info)
    : metadataIcon
  return {
    name: data.bundleDisplayName,
    displayVersion: data.bundleShortVersionString,
    icon,
    bundleId: data.softwareVersionBundleId,
    accountEmail: data.appleId,
    testFlight: mainApp ? testFlightIdentityFromInfo(mainApp.info, data) : undefined,
  }
}

const parseInfoPlist = (archive: Archive) =>
  new Promise<AppMeta | null>(resolve => {
    const infoPlistPath = archive.getEntryPaths().find(p => p.endsWith("app/Info.plist"))
    if (!infoPlistPath) return resolve(null)
    extractAndParsePlist<InfoPlist>(archive, infoPlistPath, data => {
      resolve({
        name: data.CFBundleName,
        displayVersion: data.CFBundleVersion,
        icon: data.icon,
        bundleId: data.CFBundleIdentifier,
      })
    }).catch(() => resolve(null))
  })

const readAppFileStats = (path: string) => {
  if (!FileManager.existsSync(path)) return undefined
  const { creationDate, modificationDate, size } = FileManager.statSync(path)
  return { size, stamp: `${creationDate}:${modificationDate}:${size}|` }
}

export const appFileStamp = (path: string) => readAppFileStats(path)?.stamp

export const readAppFileMetadata = async (ids: string[]) => {
  const rows = await getAllAppsByIds(ids)
  return Object.fromEntries(Object.entries(rows).map(([id, row]) => [id, {
    name: row.name,
    displayVersion: row.version,
    bundleId: row.bundle_id,
    icon: row.icon,
    accountEmail: row.account_email || undefined,
    cachedIdentity: row.tf_identity,
  }]))
}

const currentCacheStamp = (stamp: string) => `${stamp}v4:`

const readCachedIdentity = (stored: string | null | undefined, stamp: string): TestFlightFileMeta | undefined => {
  const prefix = currentCacheStamp(stamp)
  if (!stored?.startsWith(prefix) || stored.length === prefix.length) return
  return JSON.parse(stored.slice(prefix.length)) as TestFlightFileMeta
}

export const cachedTestFlightFingerprint = (stored: string | null | undefined, stamp: string) => {
  try {
    const identity = readCachedIdentity(stored, stamp)
    return identity?.tf ? scannedTestFlightFingerprint(identity) : undefined
  } catch {
    return undefined
  }
}

export const scanAppsFiles = async (publishCached?: (files: AppsFilesState) => void) => {
  const dir = Path.join(FileManager.documentsDirectory, AppConfig.file.folder)
  const state: AppsFilesState = {}

  const fileInfos = (await readDownloadDirectory(dir))
    .filter(f => f.endsWith(".ipa"))
    .map(fileName => {
      const id = fileName.replace(/\.ipa$/, "")
      return { fileName, id, path: Path.join(dir, fileName) }
    })

  if (fileInfos.length === 0) return state

  // 一次 SQL 批量查完所有已缓存的元数据
  const ids = fileInfos.map(f => f.id)
  const appsMap = await readAppFileMetadata(ids)

  const cachedFileInfo = (app: (typeof appsMap)[string], path: string, fileName: string, size: number) => ({
    name: app.name, path, size, icon: app.icon, fileName,
    displayVersion: app.displayVersion, bundleId: app.bundleId ?? "",
    accountEmail: app.accountEmail,
  })
  const uncachedFiles: typeof fileInfos = []
  for (const file of fileInfos) {
    const { fileName, id, path } = file
    const app = appsMap[id]
    const identity = app?.cachedIdentity
    if (!identity) {
      uncachedFiles.push(file)
      continue
    }
    const stats = readAppFileStats(path)
    if (!stats) continue
    const { size, stamp } = stats
    if (!(identity.startsWith(currentCacheStamp(stamp)) || identity === `${stamp}v2:` || identity === `${stamp}v3:`)) {
      uncachedFiles.push(file)
      continue
    }
    try {
      const testFlight = readCachedIdentity(identity, stamp)
      state[id] = { ...cachedFileInfo(app, path, fileName, size), ...(testFlight ? { fileStamp: stamp, ...testFlight } : {}) }
    } catch {
      uncachedFiles.push(file)
    }
  }

  if (!uncachedFiles.length) return state
  if (publishCached && Object.keys(state).length) {
    publishCached({ ...state })
    await new Promise<void>(resolve => setTimeout(resolve, 0))
  }

  for (const { fileName, id, path } of uncachedFiles) {
    const stats = readAppFileStats(path)
    if (!stats) continue
    const { size, stamp } = stats
    const fileUnchanged = () => stamp === appFileStamp(path)
    const cacheStamp = currentCacheStamp(stamp)
    const app = appsMap[id]

    const cachedFile = app && cachedFileInfo(app, path, fileName, size)
    const cachedIdentity = app?.cachedIdentity?.split("|")[1]?.replace(/^v[234]:/, "")
    const useCachedDisplay = (reason: string) => {
      if (cachedIdentity) {
        console.log(tr("未展示身份未验证的 TestFlight 文件：{0}，{1}", fileName, reason))
      } else if (cachedFile) {
        state[id] = cachedFile
      }
    }
    try {
      const archive = Archive.openForMode(path, "read")
      const meta = archive.contains("iTunesMetadata.plist")
        ? await parseITunesMetadata(archive)
        : await parseInfoPlist(archive)
      if (!fileUnchanged()) continue
      if (!meta) {
        useCachedDisplay(tr("无法解析当前包元数据"))
        continue
      }
      const { name, displayVersion, bundleId, icon, testFlight } = meta
      const accountEmail = meta.accountEmail ??
        (!testFlight && app?.cachedIdentity == null ? app?.accountEmail : undefined)
      const identity = testFlight ? JSON.stringify(testFlight) : ""
      await putMeta(id, name, displayVersion, bundleId, icon ?? undefined, accountEmail ?? "", cacheStamp + identity, fileUnchanged)
        .catch(error => console.log(tr("缓存 IPA 元数据失败：{0}，{1}", fileName, String(error))))
      if (!fileUnchanged()) continue
      state[id] = { name, path, displayVersion, size, icon, bundleId, fileName, accountEmail, ...(testFlight ? { fileStamp: stamp, ...testFlight } : {}) }
    } catch (error) {
      if (fileUnchanged()) useCachedDisplay(String(error))
      console.log(tr("读取 IPA 元数据失败：{0}，{1}", fileName, String(error)))
    }
  }
  return Object.fromEntries(ids.flatMap(id => Object.hasOwn(state, id) ? [[id, state[id]]] : []))
}

const removeFileIfExists = async (path?: string) => {
  if (path && FileManager.existsSync(path)) await FileManager.remove(path)
}

/** TF deletion may await cleanup; store callers retain their original non-blocking behavior. */
export const removeAppFile = async (id: string, path?: string, waitForCleanup = false) => {
  if (waitForCleanup) {
    await removeFileIfExists(path)
    await removeApp(id)
    return
  }
  removeFileIfExists(path).catch(e => console.log("downloadFailed", tr("删除 {0} 文件失败：{1} ❌", id, String(e))))
  removeApp(id).catch(e => console.log("downloadFailed", tr("删除 {0} SQL 元数据失败：{1} ❌", id, String(e))))
}
