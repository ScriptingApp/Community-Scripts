import { AbortController, Path, type AbortSignal } from "scripting"
import { ConnectionDiagnostic } from "../../../utils/connectionDiagnostics"
import type { AfcUploadProgress } from "../protocol/afc/upload"
import { installStagedPackage, type DeviceInstallProgress, type DeviceInstallResult } from "../protocol/installationProxy"
import { installationProxyService } from "../routes"
import { openAfcUpload, openRSDService, reserveRsdInstall } from "../session/device"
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

type PackageInstallOptions = {
  onCleanupError?: (failure: RSDInstallCleanupError) => void
  requestedAt?: number
  prepareDeadline?: AbortSignal
}

type AfcOperation = Awaited<ReturnType<typeof openAfcUpload>>

const waitForPreparation = async (
  prepare: (signal: AbortSignal, onAfcOpening?: () => void) => Promise<AfcOperation>,
  signal: AbortSignal, deadline?: AbortSignal,
) => {
  if (!deadline) return prepare(signal)
  const controller = new AbortController()
  const { promise: stopped, reject } = Promise.withResolvers<never>()
  let phase: "preflight" | "session" | "afc" = deadline.aborted ? "preflight" : "session"
  const stop = (reason: unknown) => {
    controller.abort(reason)
    if (phase === "afc") reject(reason)
  }
  const cancel = () => stop(signal.reason)
  const timedOut = () => {
    const code = "RSD_TRANSPORT_TIMEOUT"
    stop(new Error(code, { cause: new ConnectionDiagnostic(phase, code) }))
  }
  deadline.addEventListener("abort", timedOut)
  signal.addEventListener("abort", cancel)
  if (deadline.aborted) timedOut()
  try {
    return await Promise.race([prepare(controller.signal, () => { phase = "afc" }), stopped])
  } finally {
    deadline.removeEventListener("abort", timedOut)
    signal.removeEventListener("abort", cancel)
  }
}

const installIpa = async (
  { upload, prepareWriters }: AfcOperation,
  remotePath: string,
  testFlight: boolean,
  signal: AbortSignal,
  onProgress: (progress: RSDInstallProgress) => void,
  requestedAt: number,
  onCleanupError?: (failure: RSDInstallCleanupError) => void,
): Promise<PackageInstallResult> => {
  let staged = false
  let retainStaging = false
  let installConnection: RSDConnection | undefined
  try {
    const compact = prepareWriters ? await prepareWriters(signal) : false
    const prepareSeconds = (Date.now() - requestedAt) / 1000
    const { total, uploadSeconds, metrics } = await upload.run(testFlight, signal,
      progress => onProgress({ phase: "upload", ...progress }),
      error => onCleanupError?.({ resource: "staging", path: remotePath, error }), compact)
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

/** 准备上传本地 IPA，等待主路 AFC 就绪；`prepareDeadline` 只限制准备，不影响其他会话等待者，超时后在后台清理。
 * 上传和安装沿用原取消信号，退出须关闭操作。`requestedAt` 仅用于首回执计时（毫秒）。 */
export const preparePackageInstallation = async (
  { path: localPath, tf }: LocalInstallPackage,
  signal: AbortSignal,
  { onCleanupError, requestedAt = Date.now(), prepareDeadline }: PackageInstallOptions = {},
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
  const reportAfcCleanup = (error: unknown) => onCleanupError?.({ resource: "afc", error })
  const prepare = async (prepareSignal: AbortSignal, onAfcOpening?: () => void) => {
    let operation: AfcOperation | undefined
    try {
      prepareSignal.throwIfAborted()
      operation = await openAfcUpload(localPath, prepareSignal, onAfcOpening)
      await operation.upload.waitUntilReady(prepareSignal)
      prepareSignal.throwIfAborted()
      return operation
    } catch (error) {
      void Promise.try(() => operation?.upload.close()).catch(reportAfcCleanup).finally(release).catch(() => {})
      throw error
    }
  }
  const operation = await waitForPreparation(prepare, signal, prepareDeadline)
  let pending: Promise<PackageInstallResult> | undefined
  let closing: Promise<void> | undefined
  return {
    run(onProgress) {
      if (pending) return pending
      if (closing) return Promise.reject(new Error("RSD_OPERATION_CLOSED"))
      pending = installIpa(operation, remotePath, tf === true, signal, onProgress,
        requestedAt, onCleanupError).finally(release)
      return pending
    },
    close: () => closing ??= pending ? pending.then(() => {}, () => {})
      : operation.upload.close().catch(reportAfcCleanup).finally(release),
  }
}
