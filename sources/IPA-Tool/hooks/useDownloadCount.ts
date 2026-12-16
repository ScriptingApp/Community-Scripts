import { isTestFlightRestorePending, useAppsHook } from "./useAppsState"
import type { DownloadTaskDown, DownloadTasksState, DownloadTaskState } from "./useAppsState"
import type { DownloadStatus } from "../modules/download"

export type DownloadTaskItem = DownloadTaskState & { down: DownloadTaskDown }

const taskStatuses: DownloadStatus[] = ["fetching", "downloading", "installing", "completed", "cancelled", "queued", "failed", "interrupted", "paused"]

const getDownloadOrder = (task: DownloadTaskItem) =>
  task.downloadOrder ?? Number.MAX_SAFE_INTEGER

const isDownloadTask = (task: DownloadTaskState): task is DownloadTaskItem => !!task.down?.id

const activeDownloadCount = (state: DownloadTasksState) =>
  Object.values(state).reduce((count, task) => count +
    Number(isDownloadTask(task) && (task.status === "downloading" || task.status === "installing")), 0)

export const useActiveDownloadCount = () => useAppsHook.useSelector(activeDownloadCount)

export const useDownloadCount = () => {
  const [appsState] = useAppsHook()

  const downTask: DownloadTaskItem[] = []
  Object.values(appsState).forEach(task => {
    isDownloadTask(task) && taskStatuses.includes(task.status) &&
      !isTestFlightRestorePending(task.down) && downTask.unshift(task)
  })
  downTask.sort((a, b) => getDownloadOrder(a) - getDownloadOrder(b))

  return { downTask }
}
