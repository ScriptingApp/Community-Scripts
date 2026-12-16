import type { AbortSignal } from "scripting"
import { tr } from "../../localization"
import type { RSDInstallCleanupError, RSDInstallProgress } from "../rsd"
import { prepareLoopbackInstall } from "./loopbackSetup"
import { notifyNativeInstallComplete } from "./events"

export type InstallProgress = RSDInstallProgress
export type RunRSDInstallation = (onProgress: (progress: InstallProgress) => void) => Promise<void>

const reportCleanup = ({ resource, path, error }: RSDInstallCleanupError) => {
  switch (resource) {
    case "tunnel": console.warn(tr("RSD：关闭隧道句柄失败"), error); break
    case "session": console.warn(tr("RSD：关闭会话失败"), error); break
    case "afc": console.warn(tr("RSD：关闭 AFC 失败"), error); break
    case "staging": console.warn(tr("RSD：清理暂存 IPA 失败"), path, error); break
  }
}

export const withRSDInstallation = async (
  localPath: string,
  signal: AbortSignal,
  present: (run: RunRSDInstallation) => Promise<void>,
): Promise<boolean> => {
  if (!localPath.startsWith("/") || !localPath.toLowerCase().endsWith(".ipa"))
    throw new Error(tr("未找到有效的 IPA 文件"))

  signal.throwIfAborted()
  const installation = await prepareLoopbackInstall(localPath, signal, reportCleanup)
  if (installation === "blocked") return true
  if (!installation) return false
  let pending: Promise<void> | undefined
  const run: RunRSDInstallation = onProgress => pending ??= installation.run(onProgress).then(result => {
    switch (result.kind) {
      case "complete":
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
  }).finally(installation.close)
  try {
    signal.throwIfAborted()
    await present(run)
    return true
  } finally {
    if (pending) await pending.catch(() => {})
    else await installation.close()
  }
}
