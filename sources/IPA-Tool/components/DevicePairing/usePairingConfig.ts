import { AbortController, useEffect, useRef, useState, type AbortSignal } from "scripting"
import type { ToastType } from "../Toast"
import { tr } from "../../localization"
import { showActionSheet, showAlert } from "../../localization/feedback"
import { BackgroundManager } from "../../modules/BackgroundManager"
import { requestRsdPermissions, rsdErrorMessage } from "../../services/install/rsdSetup"
import {
  exportRsdPairing, getRsdPairingState, importRsdPairing, isRsdSupported, onRsdConnectionChanged, onRsdPairingChanged,
  pairingFileLimit, pairRsdDevice, removeRsdPairing, type PairingKind, type PairingStage,
} from "../../services/rsd"
import { connectionFailureDetails, diagnosticCode } from "../../utils/connectionDiagnostics"
import { scheduleAppNotification } from "../../utils/scheduleAppNotification"

const notifyPairingResult = async (title: string, body: string) => {
  try {
    await scheduleAppNotification({ title, body })
  } catch {
    console.warn("[RSD pairing notification]", "RSD_NOTIFICATION_FAILED")
  }
}

const pairingImportReaders = {
  paste: async (signal: AbortSignal) => {
    const text = await Pasteboard.getString()
    if (signal.aborted) return
    if (!text?.trim() || text.length > pairingFileLimit) throw new Error("RSD_PAIRING_FILE_INVALID")
    const bytes = new TextEncoder().encode(text)
    if (bytes.length > pairingFileLimit) throw new Error("RSD_PAIRING_FILE_INVALID")
    return bytes
  },
  file: async (signal: AbortSignal) => {
    const [path] = await DocumentPicker.pickFiles()
    if (!path || signal.aborted) return
    if (!await FileManager.isFile(path)) throw new Error("RSD_PAIRING_STAT_TYPE")
    const { size } = await FileManager.stat(path)
    if (!Number.isSafeInteger(size) || size < 0 || size > pairingFileLimit)
      throw new Error("RSD_PAIRING_STAT_SIZE")
    signal.throwIfAborted()
    const data = await FileManager.readAsData(path)
    const bytes = data.toUint8Array()
    if (!bytes || bytes.length > pairingFileLimit) throw new Error("RSD_PAIRING_FILE_INVALID")
    return bytes
  },
}

type ImportPhase = "permissions" | "read" | "import"
type PairingAction = "pair" | "import" | "export" | "remove"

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
  void notifyPairingResult(tr("设备配对失败"), message)
  await showAlert({ message })
}

export const usePairingConfig = ({ showToast, onPaired }: {
  showToast?: (type: ToastType, message: string) => void
  onPaired?: () => void
}) => {
  const [pairingState, setPairingState] = useState(getRsdPairingState)
  const paired = pairingState.classic || pairingState.remote
  const [operation, setOperation] = useState<"idle" | "processing" | PairingStage>("idle")
  const [countdown, setCountdown] = useState<{ from: Date; to: Date }>()
  const active = useRef<{ kind: PairingAction; controller: AbortController }>()
  const supported = isRsdSupported()
  const cancelPairing = () => active.current?.controller.abort(new Error("RSD_PAIRING_CANCELED"))
  useEffect(() => {
    const refresh = () => setPairingState(getRsdPairingState())
    const stopPairing = onRsdPairingChanged(refresh)
    const stopConnection = onRsdConnectionChanged(refresh)
    return () => {
      stopPairing()
      stopConnection()
      cancelPairing()
      active.current = undefined
    }
  }, [])

  const run = async (kind: PairingAction, action: (signal: AbortSignal) => Promise<void>) => {
    if (active.current) return
    if (!supported && (kind === "pair" || kind === "import")) return
    const current = { kind, controller: new AbortController() }
    const { signal } = current.controller
    active.current = current
    try {
      setOperation("processing")
      await action(signal)
    } finally {
      if (active.current === current) {
        active.current = undefined
        setCountdown(undefined)
        setOperation("idle")
      }
    }
  }

  const completed = (message: string, signal: AbortSignal) => {
    if (signal.aborted) return
    showToast?.("success", message)
    onPaired?.()
  }

  const pairDevice = () => run("pair", async signal => {
    const background = new BackgroundManager()
    const startedAt = Date.now()
    let phase = "permissions"
    try {
      await requestRsdPermissions()
      signal.throwIfAborted()
      phase = "background"
      await background.setActive(true)
      signal.throwIfAborted()
      phase = "discovery"
      await pairRsdDevice(signal, (stage, deadline) => {
        if (signal.aborted) return
        phase = pairingStagePhases[stage]
        setOperation(stage)
        setCountdown(deadline === undefined ? undefined : { from: new Date(), to: new Date(deadline) })
      })
      void notifyPairingResult(tr("VPN 回环"), tr("配对成功"))
      completed(tr("设备配对成功"), signal)
    } catch (error) {
      const code = diagnosticCode(error)
      if (signal.aborted || isPairingCanceled(code)) return
      console.warn("[RSD pairing]", connectionFailureDetails(error, pairingErrorPhases[code] ?? phase, startedAt))
      const message = rsdErrorMessage(error) ?? tr("设备配对失败，请重试。")
      void notifyPairingResult(tr("设备配对失败"), message)
      await showAlert({ message })
    } finally {
      await background.setActive(false).catch(() => {})
      background.clear()
    }
  })

  const importConfig = (source: keyof typeof pairingImportReaders, kind: PairingKind) => run("import", async signal => {
    const startedAt = Date.now()
    let phase: ImportPhase = "permissions"
    try {
      await requestRsdPermissions()
      signal.throwIfAborted()
      phase = "read"
      const bytes = await pairingImportReaders[source](signal)
      if (!bytes || signal.aborted) return
      phase = "import"
      await importRsdPairing(bytes, kind, signal)
      void notifyPairingResult(kind === "classic" ? tr("Classic 直连") : tr("VPN 回环"), tr("导入成功"))
      completed(tr("配对文件已导入"), signal)
    } catch (error) {
      if (signal.aborted) return
      await handleImportError(error, phase, startedAt)
    }
  })

  const exportConfig = (target: "file" | "copy", kind: PairingKind) => run("export", async signal => {
    try {
      const content = exportRsdPairing(kind)
      if (target === "copy") {
        await Pasteboard.setString(content)
        signal.throwIfAborted()
        showToast?.("success", tr("配对配置已复制"))
        return
      }
      const data = Data.fromString(content)
      if (!data) throw new Error("RSD_PAIRING_EXPORT_FAILED")
      const name = kind === "classic" ? "ipa-tool-classic-pairing.json" : "ipa-tool-pairing.json"
      await DocumentPicker.exportFiles({ files: [{ name, data }] })
    } catch (error) {
      if (signal.aborted) return
      await showAlert({ message: rsdErrorMessage(error) ?? (target === "copy"
        ? tr("无法复制配对配置，请重试。") : tr("无法导出配对配置，请重试。")) })
    }
  })

  const removePairing = (kind: PairingKind) => run("remove", async signal => {
    try {
      const choice = await showActionSheet({
        title: kind === "classic" ? tr("删除 Classic 配对？") : tr("删除本机配对？"),
        actions: [{ label: tr("删除"), destructive: true }],
      })
      if (choice !== 0 || signal.aborted) return
      await removeRsdPairing(kind)
    } catch (error) {
      if (signal.aborted) return
      await showAlert({ message: rsdErrorMessage(error) ?? tr("无法删除配对资料，请重试。") })
    }
  })

  return { paired, pairingState, supported, operation, countdown, cancelable: operation !== "idle" && active.current?.kind === "pair",
    pairDevice, importConfig, exportConfig, removePairing, cancelPairing }
}
