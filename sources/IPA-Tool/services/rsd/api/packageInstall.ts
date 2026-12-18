import { Path, type AbortSignal } from "scripting"
import { AfcUpload, afcService, type AfcUploadProgress } from "../protocol/afc/upload"
import { installationProxyService, installStagedPackage, type DeviceInstallProgress, type DeviceInstallResult } from "../protocol/installationProxy"
import { openRSDService, openRsdOperation, requireRsdServices, reserveRsdInstall } from "../session/device"
import type { RSDConnection } from "../transport/connection"

const stagingDirectory = "PublicStaging"
let localInstallationActive = false

/** 本地包上传及系统安装两个阶段的进度。 */
export type RSDInstallProgress = ({ phase: "upload" } & AfcUploadProgress) | ({ phase: "install" } & DeviceInstallProgress)
/** 清理哪个资源失败及其原因，独立于安装结果。 */
export type RSDInstallCleanupError = { resource: "session" | "afc" | "staging"; error: unknown; path?: string }
type PackageInstallResult =
  | Exclude<DeviceInstallResult, { kind: "unknown" }>
  | { kind: "unknown"; cause: unknown; stagingPath: string }
  | { kind: "emptyUpload" }

/** 本地成品的真实路径及扫描确认的 TF 标记；取包设备不决定容器编码。 */
export type LocalInstallPackage = { path: string; tf?: boolean }

/** 已准备的本地包安装操作；不论是否调用 `run`，调用方都要在退出时调用 `close`。 */
export type PackageInstallation = {
  run: (onProgress: (progress: RSDInstallProgress) => void) => Promise<PackageInstallResult>
  close: () => Promise<void>
}

const installIpa = async (
  upload: AfcUpload,
  remotePath: string,
  testFlight: boolean,
  signal: AbortSignal,
  onProgress: (progress: RSDInstallProgress) => void,
  prepareSeconds: number,
  onCleanupError?: (failure: RSDInstallCleanupError) => void,
): Promise<PackageInstallResult> => {
  let staged = false
  let retainStaging = false
  let installConnection: RSDConnection | undefined
  try {
    const { total, uploadSeconds, metrics } = await upload.run(testFlight, signal,
      progress => onProgress({ phase: "upload", ...progress }),
      error => onCleanupError?.({ resource: "staging", path: remotePath, error }))
    if (!(total > 0)) return { kind: "emptyUpload" }
    staged = true
    signal.throwIfAborted()

    installConnection = await openRSDService(installationProxyService, signal, { reuseOnly: true })
    const installing = Date.now()
    const result = await installStagedPackage(installConnection, remotePath, signal,
      progress => onProgress({ phase: "install", ...progress }), () => upload.retainForInstall())
    retainStaging = result.kind === "unknown"
    console.log(testFlight ? "TF AFC install" : "AFC install", {
      ...metrics, uploadSeconds, bytes: total,
      firstAckSeconds: metrics && prepareSeconds + metrics.firstAckSeconds,
      installSeconds: (Date.now() - installing) / 1000, result: result.kind,
    })
    if (result.kind !== "unknown") return result
    return { ...result, stagingPath: remotePath }
  } finally {
    await installConnection?.close().catch(error => onCleanupError?.({ resource: "session", error }))
    if (staged && !retainStaging)
      await upload.remove().catch(error => onCleanupError?.({ resource: "staging", path: remotePath, error }))
    await upload.close().catch(error => onCleanupError?.({ resource: "afc", error }))
  }
}

/** 准备将扫描到的本地 IPA 上传并交给系统安装；退出须关闭。`requestedAt` 仅用于首回执计时（毫秒）。 */
export const preparePackageInstallation = async (
  { path: localPath, tf }: LocalInstallPackage,
  signal: AbortSignal,
  onCleanupError?: (failure: RSDInstallCleanupError) => void,
  requestedAt = Date.now(),
): Promise<PackageInstallation> => {
  signal.throwIfAborted()
  const fileName = Path.basename(localPath)
  if (!fileName.toLowerCase().endsWith(".ipa") || /[/\\\0]/.test(fileName))
    throw new Error("AFC_INVALID_PATH")
  const remotePath = `${stagingDirectory}/${fileName}`
  if (localInstallationActive) throw new Error("RSD_INSTALL_BUSY")
  const releaseInstallation = reserveRsdInstall()
  localInstallationActive = true
  const release = () => {
    localInstallationActive = false
    releaseInstallation()
  }
  let upload: AfcUpload
  try {
    await requireRsdServices([afcService, installationProxyService], signal)
    upload = await AfcUpload.prepare(await openRsdOperation(afcService, localPath, signal), signal)
  } catch (error) {
    release()
    throw error
  }
  let pending: Promise<PackageInstallResult> | undefined
  let closing: Promise<void> | undefined
  return {
    run(onProgress) {
      if (pending) return pending
      if (closing) return Promise.reject(new Error("RSD_OPERATION_CLOSED"))
      pending = installIpa(upload, remotePath, tf === true, signal, onProgress,
        (Date.now() - requestedAt) / 1000, onCleanupError).finally(release)
      return pending
    },
    close: () => closing ??= pending ? pending.then(() => {}, () => {})
      : upload.close().catch(error => onCleanupError?.({ resource: "afc", error })).finally(release),
  }
}
