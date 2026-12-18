import type { AbortSignal } from "scripting"
import { tr } from "../../localization"
import { TaskNotifications, type TaskNotification } from "../../modules/TaskNotifications"
import type { LocalInstallPackage, RSDInstallCleanupError, RSDInstallProgress } from "../rsd"
import { prepareRsdInstallation } from "./rsdSetup"
import { notifyNativeInstallComplete } from "./events"

export type InstallProgress = RSDInstallProgress
type InstallTaskTransition =
  | { kind: "phase"; value: InstallProgress }
  | { kind: "completed" | "cancelled" }
  | { kind: "failed"; error: unknown }
export type InstallTaskNotification = TaskNotification<InstallProgress, InstallTaskTransition>
export type RunRSDInstallation = (listener: (event: InstallTaskNotification) => void) => Promise<void>

const reportCleanup = ({ resource, path, error }: RSDInstallCleanupError) => {
  switch (resource) {
    case "session": console.warn(tr("RSD：关闭会话失败"), error); break
    case "afc": console.warn(tr("RSD：关闭 AFC 失败"), error); break
    case "staging": console.warn(tr("RSD：清理暂存 IPA 失败"), path, error); break
  }
}

export const withRSDInstallation = async (
  item: LocalInstallPackage,
  signal: AbortSignal,
  present: (run: RunRSDInstallation) => Promise<void>,
): Promise<boolean> => {
  const { path: localPath } = item
  if (!localPath.startsWith("/") || !localPath.toLowerCase().endsWith(".ipa"))
    throw new Error(tr("未找到有效的 IPA 文件"))

  signal.throwIfAborted()
  const installation = await prepareRsdInstallation(item, signal, reportCleanup)
  if (installation === "blocked") return true
  if (!installation) return false
  let pending: Promise<void> | undefined
  const run: RunRSDInstallation = listener => {
    if (pending) return pending
    const notifications = new TaskNotifications<InstallProgress, InstallTaskTransition>()
    notifications.subscribe(listener)
    let previous: InstallProgress | undefined
    pending = installation.run(value => {
      const phaseChanged = value.phase !== previous?.phase ||
        (value.phase === "install" && previous.phase === "install" && value.status !== previous.status)
      previous = value
      if (!phaseChanged) return notifications.progress(value)
      notifications.publish({ kind: "phase", value })
    }).then(result => {
      switch (result.kind) {
        case "complete":
          notifications.publish({ kind: "completed" })
          notifyNativeInstallComplete()
          return
        case "emptyUpload":
          throw new Error(tr("IPA 上传为空，未提交安装"))
        case "rejected":
          throw new Error(`${result.code}：${result.description ?? tr("系统拒绝安装")}`)
        case "unknown":
          console.warn(tr("RSD：安装结果未知，保留暂存且不回退"), result.stagingPath, result.cause)
          throw new Error(tr("安装结果未知，请先检查主屏幕，不要重复提交。"), { cause: result.cause })
      }
    }).catch(error => {
      const cancelled = signal.aborted && (error === signal.reason || error?.name === "AbortError")
      notifications.publish(cancelled ? { kind: "cancelled" } : { kind: "failed", error })
      throw error
    }).finally(installation.close)
    return pending
  }
  try {
    signal.throwIfAborted()
    await present(run)
    return true
  } finally {
    if (pending) await pending.catch(() => {})
    else await installation.close()
  }
}
