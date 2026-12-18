import { useCallback, useObservable, useState, useEffect, useRef } from "scripting"
import { useDownloadTasks, type DownloadTaskItem } from "../../../hooks/useDownloadCount"
import { getAppState, getPublishedTestFlightStamp } from "../../../hooks/useAppsState"
import type { TestFlightEnvironment } from "../../../types/TestFlightEnvironment"
import { appFileStamp, onAppsFilesChanged, readAppFileMetadata, scanAppsFiles, type AppFileInfo, type AppsFilesState } from "../../../utils/appsFilesStore"
import { downloadTaskKey, ipaPath, packageKey, zipPath } from "../../../utils/downloadPaths"
import { scannedTestFlightFingerprint } from "../../../utils/testFlightPackage"
import { tr } from "../../../localization"

export type MergedItemSource = "task" | "file"

export type MergedItem = {
  id: string
  appId: string
  taskKey: string
  appKey: string
  source: MergedItemSource
  name: string
  displayVersion: string
  icon: string | null | undefined
  bundleId: string
  path: string
  size: number
  fileName: string
  status: string
  errorMessage?: string
  zipPath?: string
  accountEmail?: string
  tf?: boolean
  buildNumber?: string
  externalVersionId?: string
  tfEnvironment?: readonly TestFlightEnvironment[]
  fileStamp?: string
  installMode?: "stream"
  /** Actual scanned filename/DB key; task appKey remains its original package key. */
  fileAppKey?: string
}

const getFileSize = (path: string) =>
  FileManager.existsSync(path) ? FileManager.statSync(path).size : 0

const getTaskPackagePaths = (task: DownloadTaskItem) => {
  return { zipPath: zipPath(task.down), ipaPath: task.localPath ?? ipaPath(task.down) }
}

const sameItem = (previous: MergedItem, next: MergedItem) => {
  const fields = Object.keys(next) as (keyof MergedItem)[]
  return fields.length === Object.keys(previous).length && fields.every(field => {
    if (!Object.hasOwn(previous, field)) return false
    if (previous[field] === next[field]) return true
    if (field !== "tfEnvironment") return false
    const devices = next.tfEnvironment
    return !!devices && devices.length === previous.tfEnvironment?.length &&
      devices.every((device, index) => device === previous.tfEnvironment?.[index])
  })
}

const completedStoreFiles = async (tasks: DownloadTaskItem[], scanned: AppsFilesState) => {
  const missing = tasks.flatMap(task => {
    if (task.down.tf || task.status !== "completed") return []
    const id = packageKey(task.down)
    if (Object.hasOwn(scanned, id)) return []
    const { ipaPath } = getTaskPackagePaths(task)
    return FileManager.existsSync(ipaPath) ? [{ id, ipaPath, down: task.down }] : []
  })
  if (!missing.length) return {}

  const apps = await readAppFileMetadata([...new Set(missing.map(({ id }) => id))])
  const result: AppsFilesState = {}
  for (const { id, ipaPath, down } of missing) {
    const app = apps[id]
    if (!app || !FileManager.existsSync(ipaPath)) continue
    result[id] = {
      name: app.name ?? down.name,
      path: ipaPath,
      displayVersion: app.displayVersion ?? down.displayVersion ?? "",
      size: getFileSize(ipaPath),
      icon: app.icon ?? down.icon,
      bundleId: app.bundleId ?? down.bundleId ?? "",
      fileName: `${id}.ipa`,
      accountEmail: app.accountEmail || down.accountEmail,
    }
  }
  return result
}

const verifiedFiles = (files: AppsFilesState): AppsFilesState => Object.fromEntries(
  Object.entries(files).filter(([, app]) => app.tf
    ? app.fileStamp && app.fileStamp === appFileStamp(app.path)
    : FileManager.existsSync(app.path)),
)

const buildItems = (tasks: DownloadTaskItem[], appFiles: AppsFilesState) => {
  const publishedByPath = new Map<string, string>()
  const taskPackages = tasks.map(task => {
    const stream = task.down.installMode === "stream"
    const completed = task.status === "completed" && !stream
    const { ipaPath, zipPath } = stream ? { ipaPath: "", zipPath: undefined } : getTaskPackagePaths(task)
    const publishedStamp = task.down.tf && completed ? getPublishedTestFlightStamp(task.down) : undefined
    if (publishedStamp) publishedByPath.set(ipaPath, publishedStamp)
    return { task, stream, completed, ipaPath, zipPath, publishedStamp }
  })
  const filesByFingerprint = new Map<string, [string, AppFileInfo]>()
  const scannedPaths = new Set<string>()
  const staleFiles = new Set<string>()
  for (const entry of Object.entries(appFiles)) {
    const [id, file] = entry
    const published = publishedByPath.get(file.path)
    if (file.tf && published && published !== file.fileStamp && appFileStamp(file.path) !== file.fileStamp) {
      staleFiles.add(id)
      continue
    }
    scannedPaths.add(file.path)
    if (!file.tf) continue
    const fingerprint = scannedTestFlightFingerprint(file)
    if (fingerprint) filesByFingerprint.set(fingerprint, entry)
  }
  const downloadIds = new Set<string>()
  const representedRows = new Set<string>()
  const merged = taskPackages.flatMap(({ task, stream, completed, ipaPath, zipPath, publishedStamp }) => {
    const appKey = packageKey(task.down)
    const key = downloadTaskKey(task.down)
    const path = (completed ? ipaPath : zipPath) ?? ""
    const matched = task.down.tf ? filesByFingerprint.get(key) : undefined
    const scanned = task.down.tf ? matched?.[1] : appFiles[appKey]
    const appId = String(task.down.id)
    const base: MergedItem = {
      id: task.down.tf ? key : appKey,
      appId,
      taskKey: key,
      appKey,
      source: "task",
      name: task.down.name,
      displayVersion: task.down.displayVersion ?? "",
      buildNumber: task.down.tf ? task.down.buildNumber : undefined,
      icon: task.down.icon,
      bundleId: task.down.bundleId ?? "",
      path,
      size: completed ? scanned?.size ?? getFileSize(path) : 0,
      fileStamp: publishedStamp,
      fileName: `${appKey}.ipa`,
      status: task.status,
      errorMessage: task.errorMessage,
      zipPath,
      accountEmail: task.down.accountEmail,
      tf: task.down.tf,
      externalVersionId: task.down.externalVersionId,
      tfEnvironment: task.down.tfEnvironment,
      ...(stream ? { installMode: "stream" } : {}),
    }
    if (stream) return [{ ...base, id: `install:${key}`, fileName: "" }]
    // Store uses its established package-key merge and the same DownloadRow container.
    if (!task.down.tf) {
      const appFile = appFiles[appKey]
      if (appFile?.tf) return task.status === "completed" ? [] : [base]
      downloadIds.add(appKey)
      return [appFile ? { ...base, ...appFile, accountEmail: appFile.accountEmail || base.accountEmail } : base]
    }
    if (task.status === "completed" && !matched &&
        (!publishedStamp || scannedPaths.has(ipaPath) || publishedStamp !== appFileStamp(path))) return []
    if (representedRows.has(base.id)) return []
    representedRows.add(base.id)
    if (matched) downloadIds.add(matched[0])
    return [task.status === "completed" && matched ? {
      ...base, ...matched[1], id: base.id, appId, tf: true, tfAppId: appId,
      icon: matched[1].icon || base.icon,
      fileAppKey: matched[0],
      accountEmail: matched[1].accountEmail || base.accountEmail,
    } : base]
  })

  for (const [id, app] of Object.entries(appFiles)) {
    if (staleFiles.has(id)) continue
    const rowId = app.tf ? scannedTestFlightFingerprint(app) ?? `tf-file:${id}` : id
    if (!downloadIds.has(id) && !representedRows.has(rowId)) {
      representedRows.add(rowId)
      merged.push({
        id: rowId,
        appId: app.tfAppId ?? "",
        taskKey: "",
        appKey: id,
        source: "file",
        ...app,
        status: "completed",
      })
    }
  }

  return merged
}

const retainCompletedStoreFiles = (items: MergedItem[], files: AppsFilesState) => {
  for (const item of items) {
    if (item.tf || item.status !== "completed" || item.source !== "task") continue
    if (getAppState(item.taskKey).status === "deleted") {
      delete files[item.appKey]
      continue
    }
    if (Object.hasOwn(files, item.appKey) || !FileManager.existsSync(item.path)) continue
    files[item.appKey] = {
      name: item.name, path: item.path, displayVersion: item.displayVersion,
      size: item.size, icon: item.icon, bundleId: item.bundleId,
      fileName: item.fileName, accountEmail: item.accountEmail,
    }
  }
}

export const useDownloadItems = () => {
  const tasks = useDownloadTasks()
  const items = useObservable<MergedItem[]>(() => buildItems(tasks, {}))
  const [isEmpty, setIsEmpty] = useState(!items.value.length)
  const scannedFiles = useRef<AppsFilesState>({})
  const scanVersion = useRef(0)
  const hasCompletedScan = useRef(false)
  const removingAppKeys = useRef(new Map<string, number>())
  const latestTasks = useRef(tasks)
  latestTasks.current = tasks

  const setItems = useCallback((next: MergedItem[]) => {
    const current = items.value
    const previousById = new Map(current.map(item => [item.id, item]))
    let shouldAnimate = current.length !== next.length
    const reconciled = next.map(item => {
      const previous = previousById.get(item.id)
      if (!previous || (item.status === "completed" && previous.status !== "completed")) shouldAnimate = true
      return previous && sameItem(previous, item) ? previous : item
    })
    if (current.length === reconciled.length && reconciled.every((item, index) => item === current[index])) return
    const empty = reconciled.length === 0
    const publish = () => {
      items.setValue(reconciled)
      if (empty !== (current.length === 0)) setIsEmpty(empty)
    }
    if (shouldAnimate) void withAnimation(publish)
    else publish()
  }, [items])

  const syncTaskItems = useCallback((retainStoreFiles = false) => {
    // Preserve the store's established completed-file handoff on task source changes only.
    // Never derive it during deletion or a fresh scan: that would reinsert removed rows.
    if (retainStoreFiles) retainCompletedStoreFiles(items.value, scannedFiles.current)
    const removing = removingAppKeys.current
    if (!removing.size) {
      setItems(buildItems(latestTasks.current, scannedFiles.current))
      return
    }
    const visibleFiles = Object.fromEntries(Object.entries(scannedFiles.current).filter(([id]) => !removing.has(id)))
    setItems(buildItems(latestTasks.current.filter(task => !removing.has(packageKey(task.down))), visibleFiles))
  }, [items, setItems])

  const rescanAppsFiles = async () => {
    const version = ++scanVersion.current
    const files = await scanAppsFiles(hasCompletedScan.current ? undefined : cached => {
      if (version !== scanVersion.current) return
      scannedFiles.current = verifiedFiles(cached)
      syncTaskItems()
    })
    if (version !== scanVersion.current) return
    const completedFiles = await completedStoreFiles(latestTasks.current, files)
    if (version !== scanVersion.current) return
    scannedFiles.current = verifiedFiles({ ...completedFiles, ...files })
    hasCompletedScan.current = true
    syncTaskItems()
  }

  const removeDerivedAppFiles = useCallback((ids: string[], pending = false) => {
    if (!pending) {
      for (const id of ids) delete scannedFiles.current[id]
      syncTaskItems()
      return
    }
    // Invalidate scans immediately, but leave the visible commit to the normal source effect
    // (task rows) or cleanup rescan (file rows).
    ++scanVersion.current
    for (const id of ids) {
      removingAppKeys.current.set(id, (removingAppKeys.current.get(id) ?? 0) + 1)
      delete scannedFiles.current[id]
    }
    return () => {
      ++scanVersion.current
      for (const id of ids) {
        const remaining = (removingAppKeys.current.get(id) ?? 1) - 1
        if (remaining) removingAppKeys.current.set(id, remaining)
        else removingAppKeys.current.delete(id)
        delete scannedFiles.current[id]
      }
      // The service emits appsFilesChanged after releasing isolation; scan only once there.
    }
  }, [syncTaskItems])

  useEffect(() => {
    const refresh = () => rescanAppsFiles().catch(error => console.error(tr("扫描安装包失败"), error))
    const unsubscribe = onAppsFilesChanged(refresh)
    refresh()
    return () => {
      ++scanVersion.current
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    syncTaskItems(true)
  }, [tasks, syncTaskItems])

  return { items, isEmpty, removeDerivedAppFiles }
}
