import type { DownloadTaskDown } from "../hooks/useAppsState";
import {
  downloadCleanupReady,
  clearStreamInstall,
  getAppState,
  removeAppState,
  removeAppStates,
  setAppStatus,
  setProgress,
} from "../hooks/useAppsState";
import {
  DownloadManager,
  type DownloadTask,
  type DownloadStatus,
} from "../modules/download";
import { appFileStamp, notifyAppsFilesChanged, removeAppFile } from "../utils/appsFilesStore";
import { authorizeApp } from "./tool"
import { sendNotification } from "../utils";
import { AppConfig, onConfigChange } from "../constants/AppConfig";
import { testFlightOutput } from "./testFlightDownload";
import { downloadTaskKey, ipaPath, packageKey, zipFileName, zipPath } from "../utils/downloadPaths";
import { invalidateStartupDownloadDirectory } from "../utils/downloadDirectory";
import { hasScannedTestFlightBuild, hasTestFlightBuild, isTestFlightPackage } from "../utils/testFlightPackage";
import { loadStoreAuthorization, removeTaskMaterials, type StoreAuthorization } from "./downloadMaterials";
import { tr } from "../localization";
import { displayError } from "../localization/feedback";
import { notifyNativeInstallComplete } from "./install/events";
import type { StreamSource } from "./install/streaming/run";

export const downloadManager = new DownloadManager(AppConfig.download);

// Reserve TF keys for the entire batch, including restored tasks without a manager instance.
const removingTasks = new Map<string, number>();
const finishingDownloads = new Map<string, Promise<void>>();
const taskKey = (item: DownloadListActionItem) => item.taskKey ?? item.appId;
const resumableStatuses = new Set(["queued", "cancelled", "failed", "interrupted", "paused"]);
export const canStartDownloadItem = (item: DownloadListActionItem) =>
  item.source === "task" && resumableStatuses.has(item.status);
const canRetryStoreFinalization = (down: DownloadTaskDown, transferStatus?: DownloadStatus, status?: DownloadStatus) =>
  !down.tf && down.installMode !== "stream" && transferStatus === "completed" && status === "failed";
export const assertDownloadTaskAvailable = (id: string) => {
  if (removingTasks.has(id))
    throw new Error(tr("下载任务正在清理，请稍后重试"));
};

const clearFinishedMaterials = (down: DownloadTaskDown) => removeTaskMaterials(down)
  .catch(error => console.log(tr("清理下载材料失败：{0}", String(error))));

const finishDownloadedPackage = async (id: string, down: DownloadTaskDown, task: DownloadTask,
  authorization?: StoreAuthorization,
) => {
  try {
    const completion = Promise.resolve().then(async () => {
      if (!down.tf) await authorizeApp(down, authorization ?? await loadStoreAuthorization(down));
      await clearFinishedMaterials(down);
    });
    finishingDownloads.set(id, completion);
    await completion;
    if (removingTasks.has(id)) return;
    sendNotification("downloadSuccess", tr("{0} 下载完成 ✅", task.name.replace("zip", "ipa")));
    setAppStatus(id, "completed", undefined, down.tf ? down : undefined);
    if (down.tf) notifyAppsFilesChanged();
    else invalidateStartupDownloadDirectory();
    downloadManager.releaseTask(task);
  } catch (error) {
    if (removingTasks.has(id)) return;
    const errorMessage = tr("签名失败：{0}", displayError(error));
    sendNotification("downloadFailed", `${errorMessage} ❌`);
    setAppStatus(id, "failed", errorMessage, down.tf ? down : undefined);
  } finally {
    finishingDownloads.delete(id);
  }
};

onConfigChange((_, value) => {
  downloadManager.updateLimits(value);
}, "download");

export const startDownload = (
  id: string,
  down: DownloadTaskDown,
  isRun = true,
  initialStreamDescriptor?: StreamSource,
) => {
  assertDownloadTaskAvailable(id);
  const task = downloadManager.findTaskById(id);
  if (task?.status === "deleted" && !isRun) return task;
  if (task?.status === "deleted") throw new Error(tr("下载任务正在清理，请稍后重试"));
  if (task && finishingDownloads.has(id)) return task;
  if (isRun && task?.status === "completed" && canRetryStoreFinalization(down, task.status, getAppState(id).status)) {
    void finishDownloadedPackage(id, down, task);
    return task;
  }
  if (task) return task.start(isRun);
  let storeAuthorization: StoreAuthorization | undefined;
  const stream = down.installMode === "stream";
  const expectedDown = stream || down.tf ? down : undefined;

  const handleRemove = () => {
    if (!stream) void clearFinishedMaterials(down);
    removeAppState(id);
  };

  const handleFinally = async (status: DownloadStatus, task: DownloadTask) => {
    if (status !== "completed") return;
    if (stream) {
      clearStreamInstall(id, down);
      downloadManager.releaseTask(task);
      notifyNativeInstallComplete();
      return;
    }
    if (down.tf && (getAppState(id).status === "deleted" || getAppState(id).down !== down)) {
      downloadManager.releaseTask(task);
      return;
    }
    await finishDownloadedPackage(id, down, task, storeAuthorization);
  };

  const created = downloadManager.createTask({
    ...down, id, name: stream ? down.name : `${down.name}.zip`,
    ...(down.tf && !stream ? { fileName: zipFileName(down) } : {}),
  })
  const onPublished = () => { created.publishedOutput = true; };
  if (stream) created.withExecution(async run => {
    const descriptor = initialStreamDescriptor;
    initialStreamDescriptor = undefined;
    const { runStreamInstall } = await import("./install/streaming/run");
    return runStreamInstall(id, down, descriptor)(run);
  });
  else if (down.tf) created.withOutput(testFlightOutput(down, onPublished));
  else created.withPreparation(async () => {
    await downloadCleanupReady;
    storeAuthorization = await loadStoreAuthorization(down);
  });

  return created
    .onNotification(event => {
      if (removingTasks.has(id)) return;
      if (event.kind === "progress") {
        setProgress(id, event.value);
        return;
      }
      const { status } = event;
      if (status === "completed") return;
      if (event.kind === "status" ||
          (event.kind === "failed" && status !== "failed" && status !== "interrupted")) {
        setAppStatus(id, status, undefined, expectedDown);
        return;
      }
      const { error } = event;
      const detail = error && typeof error === "object" && "message" in error ? error.message : error;
      setAppStatus(id, status, String(detail || error), expectedDown);
      if (event.kind === "paused") return;
      const message = stream ? displayError(error, "安装失败，请重试") : displayError(error, "下载或授权失败，请重试");
      sendNotification("downloadFailed", `${message} ❌`);
    })
    .onRemove(handleRemove)
    .onFinally(handleFinally)
    .start(isRun);
};

export const removeDownloadTask = (
  id: string,
  options: { emitRemove?: boolean } = {}
) => {
  const existingTask = downloadManager.findTaskById(id);
  const state = getAppState(id);
  const task = existingTask ??
    (state.down ? startDownload(id, state.down, false) : undefined);
  return task?.remove(options);
};

type DownloadListActionItem = {
  id: string;
  appId: string;
  appKey: string;
  source: "task" | "file";
  path?: string;
  zipPath?: string;
  taskKey?: string;
  status: string;
  fileStamp?: string;
  fileAppKey?: string;
  tf?: boolean;
  externalVersionId?: string;
  buildNumber?: string;
  tfEnvironment?: DownloadTaskDown["tfEnvironment"];
  accountEmail?: string;
  installMode?: DownloadTaskDown["installMode"];
};

function uniqueItemsBy<T>(items: T[], key: (item: T) => string) {
  return [...new Map(items.map(item => [key(item), item])).values()];
}

const removeDownloadItem = async (item: DownloadListActionItem, down?: DownloadTaskDown) => {
  const path = item.source === "file" || item.status === "completed" ? item.path : undefined;
  const output = path && FileManager.existsSync(path) ? path : down ? ipaPath(down) : undefined;
  if (output && FileManager.existsSync(output)) {
    if (output === path && item.fileStamp && appFileStamp(output) !== item.fileStamp)
      throw new Error(tr("文件已在确认期间改变，未删除替换后的安装包"));
    const ownsOutput = down?.tf ? await hasTestFlightBuild(down, output) :
      item.tf ? await hasScannedTestFlightBuild({ ...item, tfAppId: item.appId }, output)
        : !isTestFlightPackage(output);
    if (ownsOutput) {
      if (output === path && item.fileStamp && appFileStamp(output) !== item.fileStamp)
        throw new Error(tr("文件已在确认期间改变，未删除替换后的安装包"));
      await removeAppFile(output === path ? item.fileAppKey ?? item.appKey : item.appKey, output, true);
      return;
    }
    if (item.source === "file") throw new Error(tr("文件已改变，未删除替换后的安装包"));
  }
  const temporary = down ? zipPath(down) : item.zipPath;
  if (item.source === "task" && temporary && FileManager.existsSync(temporary))
    await FileManager.remove(temporary);
};

const stopDownload = async (id: string) => {
  const completion = finishingDownloads.get(id);
  await downloadManager.findTaskById(id)?.remove({ emitRemove: false, keepFile: true });
  await completion?.catch(() => {});
};

const removeStoppedDownloadItem = async (
  item: DownloadListActionItem, down: DownloadTaskDown | undefined, stop: PromiseSettledResult<void> | undefined,
) => {
  if (stop?.status === "rejected") throw stop.reason;
  if (down?.installMode === "stream") return;
  if (down) await downloadCleanupReady;
  try {
    await removeDownloadItem(item, down);
  } finally {
    if (down) await removeTaskMaterials(down);
  }
};

const finalizeDownloadRemoval = (hasTestFlight: boolean, finish?: void | (() => void)) => {
  try { finish?.(); }
  finally { if (hasTestFlight) notifyAppsFilesChanged(); }
};

/** 多选操作必须先在源操作层合并，避免同一个文件/任务被重复删除、暂停或启动。 */
export const removeDownloadItems = async (
  items: DownloadListActionItem[],
  onRemoveDerived?: (ids: string[], pending?: boolean) => void | (() => void)
) => {
  const failures: string[] = [];
  // A confirmation can outlive its task. Validate before tombstoning or cancelling anything.
  const mergedItems = uniqueItemsBy(items, item => item.tf && item.source === "task"
    ? taskKey(item) : `${item.source}_${item.appId}_${item.appKey}`)
    .filter(item => {
      if (item.source !== "task") return true;
      const current = getAppState(taskKey(item));
      const down = current.down;
      if (!item.tf && !item.installMode && !down?.installMode) return true;
      const matches = down && Boolean(down.tf) === Boolean(item.tf) && packageKey(down) === item.appKey &&
        down.installMode === item.installMode &&
        down.externalVersionId === item.externalVersionId &&
        downloadTaskKey(down) === downloadTaskKey({ ...item, id: item.appId }) &&
        (down.accountEmail ?? "") === (item.accountEmail ?? "");
      if (!matches) failures.push(tr("{0} 的下载任务已改变，未删除新任务", item.appKey));
      return Boolean(matches);
    });
  const taskItems = mergedItems.filter(item => item.source === "task");
  const taskIds = uniqueItemsBy(taskItems, taskKey).map(taskKey);
  const snapshots = new Map(taskIds.map(id => [id, getAppState(id).down]));
  const tfAppKeys = [...new Set(mergedItems.filter(item => item.tf &&
      (item.source !== "task" || snapshots.get(taskKey(item))?.installMode !== "stream"))
    .flatMap(item => [item.appKey, item.fileAppKey ?? item.appKey]))];
  const fileAppKeys = [...new Set(mergedItems.filter(item => !item.tf && item.source === "file").map(item => item.appKey))];

  for (const id of taskIds)
    removingTasks.set(id, (removingTasks.get(id) ?? 0) + 1);

  const stops = Promise.allSettled(taskIds.map(stopDownload));
  let finishDerivedRemoval: void | (() => void) = undefined;
  try {
    finishDerivedRemoval = tfAppKeys.length ? onRemoveDerived?.(tfAppKeys, true) : undefined;
    if (taskIds.length) removeAppStates(taskIds);
    if (fileAppKeys.length) onRemoveDerived?.(fileAppKeys);
    const stopped = new Map((await stops).map((result, index) => [taskIds[index], result]));
    for (const item of mergedItems) {
      const key = item.source === "task" ? taskKey(item) : undefined;
      await removeStoppedDownloadItem(item, key === undefined ? undefined : snapshots.get(key),
        key === undefined ? undefined : stopped.get(key)).catch(error => {
        const message = tr("删除 {0} 失败：{1}", item.appKey, displayError(error));
        failures.push(message);
        console.log("downloadFailed", message, error);
      });
    }
  } finally {
    await stops;
    for (const id of taskIds) {
      const remaining = (removingTasks.get(id) ?? 1) - 1;
      if (remaining) removingTasks.set(id, remaining);
      else removingTasks.delete(id);
    }
    finalizeDownloadRemoval(tfAppKeys.length > 0, finishDerivedRemoval);
  }
  if (failures.length) sendNotification("downloadFailed", failures.join("\n"));
};

export const cancelQueuedTask = (id: string) => {
  const task = downloadManager.findTaskById(id);
  if (!task || task.status !== "queued") return;
  task.status = "cancelled";
  setAppStatus(id, "cancelled");
};

export const toggleDownloadItems = (
  items: DownloadListActionItem[],
  action: "pause" | "start"
) => {
  for (const item of uniqueItemsBy(
    items.filter(item => item.source === "task"),
    taskKey
  )) {
    if (action === "pause") {
      if (item.status === "downloading") {
        downloadManager.findTaskById(taskKey(item))?.cancel();
      } else if (item.status === "queued") {
        cancelQueuedTask(taskKey(item));
      }
    }

    if (action === "start") {
      const id = taskKey(item);
      const task = getAppState(id);
      const transferStatus = downloadManager.findTaskById(id)?.status;
      const currentStatus = transferStatus ?? task.status;
      if (!task.down || !canStartDownloadItem(item)) continue;
      if ((currentStatus && resumableStatuses.has(currentStatus)) ||
          canRetryStoreFinalization(task.down, transferStatus, task.status))
        startDownload(id, task.down);
    }
  }
};
