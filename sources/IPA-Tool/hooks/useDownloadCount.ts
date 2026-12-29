import { useState } from "scripting"
import { isTestFlightRestorePending, useAppsHook } from "./useAppsState"
import type { DownloadTaskDown, DownloadTasksState, DownloadTaskState } from "./useAppsState"
import type { DownloadStatus } from "../modules/download"

export type DownloadTaskItem = DownloadTaskState & { down: DownloadTaskDown }

const taskStatuses = new Set<DownloadStatus>([
  "fetching", "downloading", "installing", "completed", "cancelled", "queued", "failed", "interrupted", "paused", "systemPaused",
])

const isDownloadTask = (task: DownloadTaskState): task is DownloadTaskItem => !!task.down?.id

const activeDownloadCount = (state: DownloadTasksState) =>
  Object.values(state).reduce((count, task) => count +
    Number(isDownloadTask(task) && (task.status === "downloading" || task.status === "installing")), 0)

export const useActiveDownloadCount = () => useAppsHook.useSelector(activeDownloadCount)

const createDownloadTaskSelector = () => {
  let current: DownloadTaskItem[] = []
  return (state: DownloadTasksState) => {
    const next = Object.values(state).filter((task): task is DownloadTaskItem =>
      isDownloadTask(task) && taskStatuses.has(task.status) && !isTestFlightRestorePending(task.down)).reverse()
    if (current.length !== next.length || next.some((task, index) => task !== current[index])) current = next
    return current
  }
}

export const useDownloadTasks = () => {
  const [selectTasks] = useState(createDownloadTaskSelector)
  return useAppsHook.useSelector(selectTasks)
}
