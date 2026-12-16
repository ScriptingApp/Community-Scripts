import { useObservable, useState, useEffect, useRef } from "scripting"
import { useDownloadCount } from "../../../hooks/useDownloadCount"
import type { DownloadTaskItem } from "../../../hooks/useDownloadCount"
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

const itemFingerprint = (item: MergedItem) => JSON.stringify(item)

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

const buildItems = (tasks: DownloadTaskItem[], appFiles: AppsFilesState) => {
  const existingAppFiles = Object.fromEntries(
    Object.entries(appFiles).filter(([, app]) => app.tf
      ? app.fileStamp && app.fileStamp === appFileStamp(app.path)
      : FileManager.existsSync(app.path))
  ) as AppsFilesState
  const filesByFingerprint = new Map<string, [string, AppFileInfo]>()
  const scanByPath = new Map<string, AppFileInfo>()
  for (const entry of Object.entries(existingAppFiles)) {
    const [, file] = entry
    scanByPath.set(file.path, file)
    if (!file.tf) continue
    const fingerprint = scannedTestFlightFingerprint(file)
    if (fingerprint) filesByFingerprint.set(fingerprint, entry)
  }
  const downloadIds = new Set<string>()
  const representedRows = new Set<string>()
  const merged = tasks.flatMap(task => {
    const appKey = packageKey(task.down)
    const key = downloadTaskKey(task.down)
    const stream = task.down.installMode === "stream"
    const { ipaPath, zipPath } = stream ? { ipaPath: "", zipPath: undefined } : getTaskPackagePaths(task)
    const path = (task.status === "completed" ? ipaPath : zipPath) ?? ""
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
      size: task.status === "completed" ? getFileSize(path) : 0,
      fileStamp: task.down.tf && task.status === "completed" ? appFileStamp(path) : undefined,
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
      const appFile = existingAppFiles[appKey]
      if (appFile?.tf) return task.status === "completed" ? [] : [base]
      downloadIds.add(appKey)
      return [appFile ? { ...base, ...appFile, accountEmail: appFile.accountEmail || base.accountEmail } : base]
    }
    const matched = filesByFingerprint.get(key)
    if (task.status === "completed" && !matched &&
        (!base.fileStamp || getPublishedTestFlightStamp(task.down) !== base.fileStamp || scanByPath.has(ipaPath))) return []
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

  for (const [id, app] of Object.entries(existingAppFiles)) {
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

export const useDownloadItems = () => {
  const { downTask: tasks } = useDownloadCount()
  const items = useObservable<MergedItem[]>(() => buildItems(tasks, {}))
  const [isEmpty, setIsEmpty] = useState(!items.value.length)
  const scannedFiles = useRef<AppsFilesState>({})
  const scanVersion = useRef(0)
  const hasCompletedScan = useRef(false)
  const removingAppKeys = useRef(new Map<string, number>())
  const latestTasks = useRef(tasks)
  latestTasks.current = tasks

  const setItems = (next: MergedItem[]) => {
    const current = items.value
    const previousById = new Map(current.map(item => [item.id, item]))
    const reconciled = next.map(item => {
      const previous = previousById.get(item.id)
      return previous && itemFingerprint(previous) === itemFingerprint(item) ? previous : item
    })
    if (current.length === reconciled.length && reconciled.every((item, index) => item === current[index])) return
    withAnimation(() => {
      items.setValue(reconciled)
      setIsEmpty(!next.length)
    })
  }

  const syncTaskItems = (retainStoreFiles = false) => {
    // Preserve the store's established completed-file handoff on task source changes only.
    // Never derive it during deletion or a fresh scan: that would reinsert removed rows.
    if (retainStoreFiles) {
      for (const item of items.value) {
        if (item.tf || item.status !== "completed" || !FileManager.existsSync(item.path)) continue
        if (item.source === "task" && getAppState(item.taskKey).status === "deleted") {
          delete scannedFiles.current[item.appKey]
          continue
        }
        scannedFiles.current[item.appKey] ??= {
          name: item.name, path: item.path, displayVersion: item.displayVersion,
          size: item.size, icon: item.icon, bundleId: item.bundleId,
          fileName: item.fileName, accountEmail: item.accountEmail,
        }
      }
    }
    const visibleFiles = Object.fromEntries(Object.entries(scannedFiles.current)
      .filter(([id]) => !removingAppKeys.current.has(id)))
    setItems(buildItems(latestTasks.current.filter(task => !removingAppKeys.current.has(packageKey(task.down))), visibleFiles))
  }

  const rescanAppsFiles = async () => {
    const version = ++scanVersion.current
    const files = await scanAppsFiles(hasCompletedScan.current ? undefined : cached => {
      if (version !== scanVersion.current) return
      scannedFiles.current = cached
      syncTaskItems()
    })
    if (version !== scanVersion.current) return
    const completedFiles = await completedStoreFiles(latestTasks.current, files)
    if (version !== scanVersion.current) return
    scannedFiles.current = { ...completedFiles, ...files }
    hasCompletedScan.current = true
    syncTaskItems()
  }

  const removeDerivedAppFiles = (ids: string[], pending = false) => {
    if (!pending) {
      for (const id of ids) delete scannedFiles.current[id]
      syncTaskItems()
      return
    }
    // Invalidate scans immediately, but leave the visible commit to the normal source effect
    // (task rows) or cleanup rescan (file rows), matching the store deletion animation path.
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
  }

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
  }, [JSON.stringify(tasks)])

  return { items, isEmpty, removeDerivedAppFiles }
}
