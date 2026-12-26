import { AbortController, Script, type AbortSignal } from "scripting"
import { tr } from "../../localization"
import { showAlert } from "../../localization/feedback"
import { connectionFailureDetails, diagnosticCode } from "../../utils/connectionDiagnostics"
import {
  getRsdPairingState, isRsdSupported, preparePackageInstallation, type LocalInstallPackage, type PackageInstallation,
  type RSDInstallCleanupError,
} from "../rsd"

const otaFallbackWaitMs = 500
let pythonStarted = false

const ensurePythonAccess = async () => {
  if (pythonStarted) return
  if ((await Python.run("pass")).exitCode !== 0) throw new Error("RSD_TRANSPORT_WORKER_START_FAILED")
  pythonStarted = true
}

export const requestRsdPermissions = async () => {
  const granted = await Script.requestAccess(["fileSystem"])
  if (!granted.includes("fileSystem")) throw new Error("RSD_PERMISSION_DENIED")
}

export const rsdErrorMessage = (error: unknown) => {
  switch (diagnosticCode(error)) {
    case "RSD_TRANSPORT_PYTHON_UNAVAILABLE": return tr("当前版本不支持 RSD 安装，请使用tf最新版本Scripting 后重试。")
    case "RSD_CTYPES_OPENSSL_UNAVAILABLE": return tr("当前 Scripting 无法使用进程内 OpenSSL，不能使用系统安装。")
    case "RSD_PERMISSION_DENIED":
    case "SCRIPT_API_ACCESS_DENIED":
    case "ERR_PRO_REQUIRED": return tr("请允许 IPA-Tool 使用 Python 和文件访问后重试。")
    case "RSD_UNPAIRED": return tr("请先在设置的「设备配对」中配对或导入配对文件。")
    case "RSD_PAIRING_REJECTED": return tr("设备拒绝了配对，请在设置中删除配对后重新配对或导入文件。")
    case "RSD_CLASSIC_SERVICE_REJECTED": return tr("系统拒绝安装")
    case "RSD_CLASSIC_SERVICE_PORT":
    case "RSD_CTYPES_CLASSIC_TLS_REJECTED":
    case "RSD_AFC_CLASSIC_UNAVAILABLE": return tr("无法连接系统安装所需的设备服务，请重试。")
    case "RSD_INSTALL_BUSY":
    case "AFC_STAGING_BUSY": return tr("正在安装另一个本地安装包，请稍后重试。")
    case "RSD_SETTINGS_BUSY": return tr("请等当前安装或配对操作结束后再试。")
    case "RSD_PAIRING_FILE_INVALID": return tr("配对文件无法读取或格式无效，原配对资料未改动。")
    case "RSD_PAIRING_STORE_FAILED": return tr("无法保存配对资料，请重试。")
    case "RSD_ALREADY_PAIRED": return tr("设备已有配对资料，请先删除配对。")
    case "RSD_PAIRING_SETUP_TIMEOUT": return tr("等待配对超时，请重试并在系统设置中确认配对。")
    case "RSD_PAIRING_ANNOUNCEMENT_FAILED": return tr("无法启动本机配对，请重试。")
    case "AFC_INVALID_PATH":
    case "AFC_INVALID_LOCAL_FILE": return tr("未找到有效的 IPA 文件")
  }
}

export const prepareRsdInstallation = async (
  item: LocalInstallPackage,
  signal: AbortSignal,
  onCleanupError: (failure: RSDInstallCleanupError) => void,
): Promise<PackageInstallation | "blocked" | undefined> => {
  const requestedAt = Date.now()
  const deadline = item.tf ? undefined : new AbortController()
  const timer = deadline && setTimeout(() => deadline.abort(), otaFallbackWaitMs)
  let failurePhase = "preflight"
  try {
    if (!isRsdSupported()) throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE")
    const { classic, remote, active } = getRsdPairingState()
    if (!classic && !remote) throw new Error("RSD_UNPAIRED")
    await requestRsdPermissions()
    signal.throwIfAborted()
    if (active) pythonStarted = true
    if (!item.tf) await ensurePythonAccess()
    signal.throwIfAborted()
    failurePhase = "prepare"
    return await preparePackageInstallation(item, signal, {
      onCleanupError, requestedAt, prepareDeadline: deadline?.signal,
    })
  } catch (error) {
    signal.throwIfAborted()
    const message = rsdErrorMessage(error)
    if (message) {
      await showAlert({ message })
      return "blocked"
    }
    if (item.tf) throw new Error(tr("无法连接系统安装所需的设备服务，请重试。"), { cause: error })
    const { phase, code, reason } = connectionFailureDetails(error, failurePhase)
    console.warn("[OTA fallback]", "selected", {
      phase, code, ...(reason !== undefined && reason !== code && { reason }),
    })
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}
