import { AbortController, useEffect, useRef, useState } from "scripting"
import type { ToastType } from "../Toast"
import { tr } from "../../localization"
import { showActionSheet, showAlert } from "../../localization/feedback"
import { BackgroundManager } from "../../modules/BackgroundManager"
import { requestRsdPermissions, rsdErrorMessage } from "../../services/install/rsdSetup"
import {
  exportRsdPairing, importRsdPairing, isRsdPaired, isRsdSupported, onRsdPairingChanged, pairingFileLimit,
  pairRsdDevice, removeRsdPairing, type PairingStage,
} from "../../services/rsd"
import { connectionFailureDetails, diagnosticCode } from "../../utils/connectionDiagnostics"
import { sendNotification } from "../../utils/notification"

const notifyPairingResult = (success: boolean, message: string) => {
  void sendNotification(success ? tr("设备配对成功") : tr("设备配对失败"), message).catch(() => {
    console.warn("[RSD pairing notification]", "RSD_NOTIFICATION_FAILED")
  })
}

const readPairingImport = async (source: "paste" | "file") => {
  if (source === "paste") {
    const text = await Pasteboard.getString()
    if (!text?.trim() || text.length > pairingFileLimit) throw new Error("RSD_PAIRING_FILE_INVALID")
    const bytes = new TextEncoder().encode(text)
    if (bytes.length > pairingFileLimit) throw new Error("RSD_PAIRING_FILE_INVALID")
    return bytes
  }
  const [path] = await DocumentPicker.pickFiles()
  if (!path) return
  if (!await FileManager.isFile(path)) throw new Error("RSD_PAIRING_STAT_TYPE")
  const { size } = await FileManager.stat(path)
  if (!Number.isSafeInteger(size) || size < 0 || size > pairingFileLimit)
    throw new Error("RSD_PAIRING_STAT_SIZE")
  const data = await FileManager.readAsData(path)
  const bytes = data.toUint8Array()
  if (!bytes || bytes.length > pairingFileLimit) throw new Error("RSD_PAIRING_FILE_INVALID")
  return bytes
}

const hasWiFi = async () => {
  const device: typeof Device & {
    getNetworkState?: () => Promise<{ status: string; interfaces: readonly string[] }>
  } = Device
  if (typeof device.getNetworkState === "function") {
    const network = await device.getNetworkState()
    return network?.status === "satisfied" && network.interfaces.includes("wifi")
  }
  return device.networkInterfaces?.()?.en0?.some(({ address, isInternal }) =>
    !isInternal && !!address && address !== "0.0.0.0" && address !== "::") === true
}

const checkWiFi = async () => {
  if (await hasWiFi().catch(() => false)) return true
  await showAlert({ message: tr("请连接 Wi-Fi 后再配对或导入配置。") })
  return false
}

type ImportPhase = "permissions" | "read" | "import"

const pairingErrorPhases: Readonly<Record<string, string | undefined>> = {
  RSD_PERMISSION_DENIED: "permissions",
  SCRIPT_API_ACCESS_DENIED: "permissions",
  RSD_PAIRING_ANNOUNCEMENT_FAILED: "discovery",
  RSD_PAIRING_FILE_INVALID: "parse",
  RSD_PAIRING_REJECTED: "handshake",
  RSD_PAIRING_STORE_FAILED: "save",
}

const pairingStagePhases = { waiting: "discovery", pairing: "handshake", verifying: "verification" } as const
const isPairingCanceled = (code: ReturnType<typeof diagnosticCode>) =>
  code === "RSD_PAIRING_CANCELED" || code === "RSD_TRANSPORT_CLOSED" || code === "AbortError"

const handleImportError = async (error: unknown, phase: ImportPhase, startedAt: number) => {
  const code = diagnosticCode(error)
  if (isPairingCanceled(code)) return
  const failurePhase = phase === "import"
    ? pairingErrorPhases[code] ?? (code === "RSD_PAIRING_UNREACHABLE" ? "discovery" : phase)
    : phase
  console.warn("[RSD pairing import]", connectionFailureDetails(error, failurePhase, startedAt))
  const message = (error as { message?: unknown })?.message === "RSD_PAIRING_UNREACHABLE" ? tr("无法连接本机配对服务，原配对资料未改动。")
    : rsdErrorMessage(error) ?? tr("配对文件无法读取或格式无效，原配对资料未改动。")
  notifyPairingResult(false, message)
  await showAlert({ message })
}

export const usePairingConfig = ({ showToast, onPaired }: {
  showToast?: (type: ToastType, message: string) => void
  onPaired?: () => void
}) => {
  const [paired, setPaired] = useState(isRsdPaired)
  const [operation, setOperation] = useState<"idle" | "processing" | PairingStage>("idle")
  const [countdown, setCountdown] = useState<{ from: Date; to: Date }>()
  const active = useRef(false)
  const pairing = useRef<AbortController>()
  const supported = isRsdSupported()
  const cancelPairing = () => pairing.current?.abort(new Error("RSD_PAIRING_CANCELED"))
  useEffect(() => onRsdPairingChanged(() => setPaired(isRsdPaired())), [])
  useEffect(() => cancelPairing, [])

  const run = async (action: () => Promise<void>, needsWiFi = false) => {
    if (active.current) return
    active.current = true
    try {
      if (needsWiFi && (!supported || !await checkWiFi())) return
      setOperation("processing")
      await action()
    } finally {
      active.current = false
      setCountdown(undefined)
      setOperation("idle")
    }
  }

  const pairDevice = () => run(async () => {
    const controller = new AbortController()
    const background = new BackgroundManager()
    const startedAt = Date.now()
    let phase = "permissions"
    pairing.current = controller
    try {
      await requestRsdPermissions()
      controller.signal.throwIfAborted()
      phase = "background"
      await background.setActive(true)
      phase = "discovery"
      await pairRsdDevice(controller.signal, (stage, deadline) => {
        phase = pairingStagePhases[stage]
        setOperation(stage)
        setCountdown(deadline === undefined ? undefined : { from: new Date(), to: new Date(deadline) })
      })
      const message = tr("设备配对成功")
      showToast?.("success", message)
      notifyPairingResult(true, message)
      onPaired?.()
    } catch (error) {
      const code = diagnosticCode(error)
      if (controller.signal.aborted || isPairingCanceled(code)) return
      console.warn("[RSD pairing]", connectionFailureDetails(error, pairingErrorPhases[code] ?? phase, startedAt))
      const message = rsdErrorMessage(error) ?? tr("设备配对失败，请重试。")
      notifyPairingResult(false, message)
      await showAlert({ message })
    } finally {
      pairing.current = undefined
      await background.setActive(false).catch(() => {})
      background.clear()
    }
  }, true)

  const importConfig = (source: "paste" | "file") => run(async () => {
    const startedAt = Date.now()
    let phase: ImportPhase = "permissions"
    try {
      await requestRsdPermissions()
      phase = "read"
      const bytes = await readPairingImport(source)
      if (!bytes || !await checkWiFi()) return
      phase = "import"
      await importRsdPairing(bytes)
      const message = tr("配对文件已导入")
      showToast?.("success", message)
      notifyPairingResult(true, message)
      onPaired?.()
    } catch (error) {
      await handleImportError(error, phase, startedAt)
    }
  }, true)

  const exportConfig = (target: "file" | "copy") => run(async () => {
    try {
      const content = exportRsdPairing()
      if (target === "copy") {
        await Pasteboard.setString(content)
        showToast?.("success", tr("配对配置已复制"))
        return
      }
      const data = Data.fromString(content)
      if (!data) throw new Error("RSD_PAIRING_EXPORT_FAILED")
      await DocumentPicker.exportFiles({ files: [{ name: "ipa-tool-pairing.json", data }] })
    } catch (error) {
      await showAlert({ message: rsdErrorMessage(error) ?? (target === "copy"
        ? tr("无法复制配对配置，请重试。") : tr("无法导出配对配置，请重试。")) })
    }
  })

  const removePairing = () => run(async () => {
    try {
      const choice = await showActionSheet({
        title: tr("删除配对？"),
        message: tr("只删除本机配对资料。重新配对前无法使用设备服务。"),
        actions: [{ label: tr("删除"), destructive: true }],
      })
      if (choice !== 0) return
      await removeRsdPairing()
    } catch (error) {
      await showAlert({ message: rsdErrorMessage(error) ?? tr("无法删除配对资料，请重试。") })
    }
  })

  return { paired, supported, operation, countdown, cancelable: operation !== "idle" && !!pairing.current,
    pairDevice, importConfig, exportConfig, removePairing, cancelPairing }
}
