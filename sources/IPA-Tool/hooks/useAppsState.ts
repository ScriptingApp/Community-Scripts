import { useEffect, useState } from "scripting"
import { createGlobalState } from "../modules/createGlobalStateUtils"
import { AppConfig } from "../constants/AppConfig"
import { AppResources } from "../constants/AppResources"
import { PLATFORM, type Platform } from "../constants/Platform"
import { cleanupOrphanRows } from "../modules/AppDB"
import { appFileStamp, cachedTestFlightFingerprint, readAppFileMetadata } from "../utils/appsFilesStore"
import { downloadTaskKey, ipaPath, packageKey, zipFileName, zipPath } from "../utils/downloadPaths"
import { readStartupDownloadDirectory, removeOrphanDownloadZips } from "../utils/downloadDirectory"
import { hasTestFlightBuild } from "../utils/testFlightPackage"
import { isDefaultTestFlightTask } from "../utils/testFlightIdentity"
import type { TestFlightEnvironment } from "../types/TestFlightEnvironment"
import { pruneDownloadMaterials } from "../modules/DownloadMaterials"
import { downloadMaterialKey } from "../services/downloadMaterials"

import type {
  DownloadTaskOptions,
  DownloadStatus,
  Progress,
} from "../modules/download"
import { tr } from "../localization"

export type DownloadTaskDown = Omit<DownloadTaskOptions, "id" | "fileName"> & {
  id: string
  displayVersion?: string
  buildNumber?: string
  externalVersionId?: string
  bundleId?: string
  icon?: string
  accountEmail?: string
  storePlatform?: Platform
  storeRequestedLatest?: boolean
  tf?: boolean
  tfEnvironment?: readonly TestFlightEnvironment[]
  ipaFileKey?: string
  installMode?: "stream"
}

export type DownloadTaskState = {
  down?: DownloadTaskDown
  deletedDownload?: Pick<DownloadTaskDown, "id" | "folder" | "name" | "tf" | "externalVersionId" | "buildNumber" | "displayVersion" | "ipaFileKey" | "accountEmail" | "tfEnvironment">
  status: DownloadStatus
  errorMessage?: string
  localPath?: string
  localSize?: number
  installMayHaveCompleted?: boolean
}
export type DownloadTasksState = Record<string, DownloadTaskState>

const taskFields = {
  down: true, deletedDownload: true, status: true, errorMessage: true,
  localPath: true, localSize: true, installMayHaveCompleted: true,
} satisfies Record<keyof DownloadTaskState, true>
const taskFieldNames = Object.keys(taskFields) as (keyof DownloadTaskState)[]

const readTaskFields = (task: DownloadTaskState): DownloadTaskState => {
  const currentFields = taskFieldNames.filter(field => Object.hasOwn(task, field))
  return currentFields.length === Object.keys(task).length ? task
    : Object.fromEntries(currentFields.map(field => [field, task[field]])) as DownloadTaskState
}

// 初始状态
const initState: DownloadTasksState = {}

// 创建全局状态管理
export const useAppsHook = createGlobalState(
  (state: DownloadTasksState, action: (prev: DownloadTasksState) => DownloadTasksState) => {
    const updates = action(state)
    return { ...state, ...updates }
  },
  initState,
  { storageKey: AppResources.downloadTasks }
)

const getNormalizedStatus = (state: DownloadTaskState) => {
  if (!state.down || state.status === "deleted") return "default"

  if (state.status === "queued") return "queued"

  if (state.status === "completed") {
    return FileManager.existsSync(ipaPath(state.down)) ? "completed" : "default"
  }

  return FileManager.existsSync(zipPath(state.down)) ? state.status : "default"
}

type DeletedDownload = NonNullable<DownloadTaskState["deletedDownload"]>

const deletedPath = ({ id, name, folder, externalVersionId, buildNumber, displayVersion, ipaFileKey, accountEmail, tfEnvironment }: DownloadTaskDown): DeletedDownload =>
  ({ id, name, folder, tf: true, externalVersionId, buildNumber, displayVersion, ipaFileKey, accountEmail, tfEnvironment })
const fileIdentityFields = new Set(["id", "name", "folder", "tf", "externalVersionId", "buildNumber", "displayVersion",
  "ipaFileKey", "accountEmail", "tfEnvironment"])
const downloadFields = new Set([...fileIdentityFields, "url", "totalSize", "timeout", "bundleId", "icon",
  "storePlatform", "storeRequestedLatest", "installMode"])
const isCurrentTestFlightTask = (key: string, down: DeletedDownload, fields = fileIdentityFields) =>
  down.tf === true && !!key && !!down.ipaFileKey && !!down.accountEmail &&
  key === downloadTaskKey(down) && Object.keys(down).every(field => fields.has(field)) &&
  (!("installMode" in down) || (down.installMode === "stream" && isDefaultTestFlightTask(down)))

const clearDeletedZip = (down: NonNullable<DownloadTaskState["deletedDownload"]>) => {
  if (!down.externalVersionId) return true
  const temporaryPath = zipPath(down)
  try {
    if (FileManager.existsSync(temporaryPath)) FileManager.removeSync(temporaryPath)
    return true
  } catch (error) {
    console.log(tr("未清除 TestFlight 临时文件：{0}", String(error)))
    return false
  }
}

type TestFlightRestore = DownloadTaskState & { down: DownloadTaskDown }
const pendingTestFlightRestore = new Map<string, TestFlightRestore>()
const publishedTestFlightStamps = new WeakMap<DownloadTaskDown, string>()

const restoreStreamTask = (state: DownloadTaskState): DownloadTaskState => {
  const status = state.status === "failed" || state.status === "cancelled" ? state.status : "interrupted"
  if (state.status === status && state.localPath === undefined && state.localSize === undefined) return state
  return {
    down: state.down, status,
    errorMessage: state.errorMessage,
    installMayHaveCompleted: state.installMayHaveCompleted === true || undefined,
  }
}

const restoreTestFlightTask = (key: string, state: TestFlightRestore): DownloadTaskState => {
  const { down } = state
  if (down.installMode === "stream") return restoreStreamTask(state)
  if (state.status === "completed" || FileManager.existsSync(ipaPath(down))) {
    pendingTestFlightRestore.set(key, state)
    return state
  }
  const status = state.status === "failed" ? "failed" : "cancelled"
  return state.status === status && state.localSize === 0 ? state : { ...state, status, localSize: 0 }
}

export const getPublishedTestFlightStamp = (down: DownloadTaskDown) => publishedTestFlightStamps.get(down)
export const isTestFlightRestorePending = (down: DownloadTaskDown) =>
  down.tf && pendingTestFlightRestore.get(downloadTaskKey(down))?.down === down

const taskStillPending = (key: string, pending: TestFlightRestore) => {
  const current = useAppsHook.getState()[key]
  return current?.down === pending.down && current.status === pending.status ? current : undefined
}

const restoreDownloadTasks = () => {
  const appsState = useAppsHook.getState()
  const restoredTasks: DownloadTasksState = {}
  let changed = false
  for (const [key, storedTask] of Object.entries(appsState)) {
    const appState = readTaskFields(storedTask)
    changed ||= appState !== storedTask
    if (appState.deletedDownload) {
      if (appState.status === "deleted" && !appState.down && isCurrentTestFlightTask(key, appState.deletedDownload)) {
        restoredTasks[key] = appState
        continue
      }
      changed = true
      continue
    }
    if (appState.down?.tf) {
      if (appState.status !== "deleted" && isCurrentTestFlightTask(key, appState.down, downloadFields))
        restoredTasks[key] = restoreTestFlightTask(key, appState as TestFlightRestore)
      changed ||= restoredTasks[key] !== appState
      continue
    }
    if (!appState.down?.storePlatform || appState.down.id !== key ||
        Object.keys(appState.down).some(field => !downloadFields.has(field))) {
      changed = true
      continue
    }
    if (appState.down.installMode !== undefined) {
      const { down, status } = appState
      if (status !== "deleted" && down.installMode === "stream" && down.storePlatform === PLATFORM.IOS &&
          down.accountEmail && down.bundleId && down.externalVersionId && down.buildNumber && down.displayVersion)
        restoredTasks[key] = restoreStreamTask(appState)
      changed ||= restoredTasks[key] !== appState
      continue
    }
    const status = getNormalizedStatus(appState)
    switch (status) {
      case "queued":
      case "downloading":
        restoredTasks[key] = { ...appState, status: "cancelled" }
        changed = true
        break

      case "failed":
      case "cancelled":
      case "completed":
        restoredTasks[key] = appState
        break

      default:
        changed = true
        break
    }
  }

  if (changed) useAppsHook.setState(restoredTasks)
}

restoreDownloadTasks()

const deletedDownloads = Object.values(useAppsHook.getState()).flatMap(state =>
  state.deletedDownload ? [state.deletedDownload] : [])

const protectedSqlIds = Object.values(useAppsHook.getState() ?? {})
  .filter(app => app.status !== "deleted" && app.down?.installMode !== "stream")
  .map(app => app.down ? packageKey(app.down) : "")
  .filter(Boolean)
void cleanupOrphanRows(AppConfig.file.folder, protectedSqlIds)
  .catch(error => console.log(tr("扫描缓存清理失败：{0}", String(error))))

/** 启动清理完成后才允许保存新材料。 */
export const downloadCleanupReady = Promise.try(async () => {
  const folder = AppConfig.file.folder
  const directory = readStartupDownloadDirectory(folder)
  const lookup = [...new Set([...pendingTestFlightRestore.values()].flatMap(({ down }) =>
    down.folder === folder ? [packageKey(down)] : []))]
  const cached = lookup.length ? await readAppFileMetadata(lookup).catch(() => undefined) : undefined
  if (cached) {
    const completedTasks: DownloadTasksState = {}
    for (const [key, state] of pendingTestFlightRestore) {
      const { down } = state
      const current = taskStillPending(key, state)
      if (down.folder !== folder || !current) continue
      const identity = cached[packageKey(down)]?.cachedIdentity
      if (!identity) continue
      const stamp = appFileStamp(ipaPath(down))
      if (!stamp || cachedTestFlightFingerprint(identity, stamp) !== key) continue
      clearDeletedZip(down)
      pendingTestFlightRestore.delete(key)
      publishedTestFlightStamps.set(down, stamp)
      completedTasks[key] = { ...current, status: "completed" }
    }
    if (Object.keys(completedTasks).length) useAppsHook.dispatchState(() => completedTasks)
  }
  for (const [key, state] of pendingTestFlightRestore) {
    if (!taskStillPending(key, state)) {
      pendingTestFlightRestore.delete(key)
      continue
    }
    const path = ipaPath(state.down)
    const stamp = appFileStamp(path)
    const completed = stamp && await hasTestFlightBuild(state.down, path) && stamp === appFileStamp(path)
    pendingTestFlightRestore.delete(key)
    if (!taskStillPending(key, state)) continue
    if (completed || state.status === "completed") clearDeletedZip(state.down)
    if (completed) {
      publishedTestFlightStamps.set(state.down, stamp)
      setAppState(key, { status: "completed" })
    } else if (state.status !== "completed") {
      setAppState(key, { status: state.status === "failed" ? "failed" : "cancelled", localSize: 0 })
    } else {
      useAppsHook.dispatchState(prev => {
        delete prev[key]
        return {}
      })
    }
  }
  const protectedNames = new Set<string>()
  for (const down of deletedDownloads) {
    if (down.folder === folder && down.externalVersionId) protectedNames.add(zipFileName(down))
    if (clearDeletedZip(down)) {
      useAppsHook.setState(prev => Object.fromEntries(Object.entries(prev).filter(([, state]) =>
        !(state.status === "deleted" && state.deletedDownload &&
          JSON.stringify(state.deletedDownload) === JSON.stringify(down)))))
    }
  }
  const activeKeys = new Set<string>()
  for (const { down, status } of Object.values(useAppsHook.getState())) {
    if (!down || down.installMode === "stream" || status === "deleted" || status === "completed") continue
    if (down.folder === folder) protectedNames.add(zipFileName(down))
    const key = downloadMaterialKey(down)
    if (key) activeKeys.add(key)
  }
  await Promise.all([
    pruneDownloadMaterials(activeKeys),
    removeOrphanDownloadZips(directory, protectedNames),
  ])
})
// 显式消费者仍会收到拒绝；这里仅避免页面尚未续传时出现未处理 Promise。
void downloadCleanupReady.catch(error => console.log(tr("下载材料初始化失败：{0}", String(error))))

/**
 * 应用下载状态管理
 *
 * 全部采用模块级导出：只暴露 useAppsHook（响应式 Hook）和纯函数 setter/getter。
 * 组件内通过 useAppsHook() 订阅状态；非组件场景（service、异步回调）通过模块级函数操作。
 */

/** 读单项快照（非响应式），不触发组件订阅 */
export const getAppState = (id: string): Partial<DownloadTaskState> => {
  const state = useAppsHook.getState()?.[id]
  return state?.status === "deleted" ? { status: "deleted" } : state ?? {}
}

export const isDownloadOutputReserved = (path: string, except: string) =>
  Object.entries(useAppsHook.getState()).some(([id, { down, status }]) =>
    id !== except && down?.tf && down.installMode !== "stream" && status !== "deleted" && ipaPath(down) === path)

/** 更新状态 */
export const setAppStatus = (id: string, status: DownloadStatus, errorMessage?: string, expectedDown?: DownloadTaskDown) => {
  useAppsHook.dispatchState(prev => {
    if (prev[id]?.deletedDownload ||
        (expectedDown && prev[id]?.down !== expectedDown)) return {}
    if (expectedDown?.tf && status === "completed") {
      const stamp = appFileStamp(ipaPath(expectedDown))
      if (stamp) publishedTestFlightStamps.set(expectedDown, stamp)
    }
    const stream = expectedDown?.installMode === "stream"
    const startsStreamAttempt = stream && status === "fetching"
    const updatesStreamPause = stream && (status === "paused" || status === "systemPaused" ||
      (status === "downloading" && prev[id]?.status === "paused"))
    if (startsStreamAttempt) delete _progress[id]
    return {
      [id]: {
        ...prev[id],
        status,
        ...(errorMessage !== undefined || startsStreamAttempt || updatesStreamPause ? { errorMessage } : {}),
      },
    }
  })
}

/** 更新应用完整属性（合并） */
export const setAppState = (id: string, prop: Partial<DownloadTaskState>) => {
  if (prop.down?.tf && !isCurrentTestFlightTask(id, prop.down, downloadFields))
    throw new Error(tr("TestFlight 下载任务缺少构建版本 ID，未保存任务"))
  useAppsHook.dispatchState(prev => ({
    [id]: { ...prev[id], ...prop, ...(prop.down ? { deletedDownload: undefined } : {}) },
  }))
}

/** 移除应用状态（标记为 deleted） */
export const removeAppState = (id: string) => {
  removeAppStates([id])
}

/** 批量移除应用状态（标记为 deleted） */
export const removeAppStates = (ids: string[]) => {
  useAppsHook.dispatchState(prev =>
    Object.fromEntries(ids.map(id => {
      const down = prev[id]?.down
      const deletedDownload = down?.tf && down.installMode !== "stream" ? deletedPath(down) : prev[id]?.deletedDownload
      return [id, { status: "deleted", ...(deletedDownload ? { deletedDownload } : {}) }]
    }))
  )
}

export const clearStreamInstall = (id: string, down: DownloadTaskDown) => {
  useAppsHook.dispatchState(prev => {
    if (prev[id]?.down === down) {
      delete prev[id]
      delete _progress[id]
    }
    return {}
  })
}

// ── 进度（独立内存快照，组件轮询，不持久化）──

const _progress: Record<string, Progress> = (() => {
  const appsSnapshot = useAppsHook.getState()
  return Object.fromEntries(
    Object.entries(appsSnapshot)
      .map(([id, app]) => {
        const total = app.down?.totalSize
        if (!total || !app.down || app.down.installMode === "stream" || app.status === "completed") return
        const localPath = zipPath(app.down)
        const downloaded = FileManager.existsSync(localPath) ? FileManager.statSync(localPath).size : 0
        return [id, { downloaded, total, percent: total > 0 ? downloaded / total : 0 }]
      })
      .filter((entry): entry is [string, Progress] => Boolean(entry))
  )
})()

/** 服务层写进度 */
export const setProgress = (id: string, progress: Progress) => {
  _progress[id] = progress
}

const emptyProgress: Progress = { downloaded: 0, total: 0, percent: 0 }

/** 非组件读进度快照 */
export const getProgress = (id: string): Progress =>
  _progress[id] ?? emptyProgress

/** 组件自轮询进度 hook */
export const useProgress = (id: string, status?: DownloadStatus | string, interval = 100, shouldRefresh?: () => boolean) => {
  const snapshot = getProgress(id)
  const [, setLocal] = useState<Progress>(() => snapshot)
  const isRunning = status === undefined || status === "fetching" || status === "downloading"

  useEffect(() => {
    if (!isRunning) return

    let previous = snapshot
    let timer: ReturnType<typeof setTimeout>
    const poll = () => {
      const progress = shouldRefresh?.() === false ? previous : getProgress(id)
      if (progress !== previous) {
        previous = progress
        setLocal(progress)
      }
      timer = setTimeout(poll, interval)
    }
    timer = setTimeout(poll, interval)
    return () => clearTimeout(timer)
  }, [id, isRunning, interval, shouldRefresh])

  return snapshot
}
