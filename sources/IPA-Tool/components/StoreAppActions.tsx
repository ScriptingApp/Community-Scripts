import { Button } from "scripting"
import { useAppsHook } from "../hooks/useAppsState"
import { useRsdStreamAvailable } from "../hooks/useRsdStreamAvailable"
import { useStartAppDownload } from "../hooks/useStartAppDownload"
import { tr } from "../localization"
import { displayError, showAlert } from "../localization/feedback"
import DownloadIcon from "./DownloadIcon"
import { canDirectlyInstallStoreApp, matchesStoreDownload, requestStoreDownload, useStoreDownloadPreparation,
  type StoreDownloadRequest } from "../services/api/storeDownload"
import { downloadPackageSwipeButton, type DownloadPackageSwipeHost } from "./DownloadPackageSwipe"
import { ensureDevicePairing } from "./DevicePairing/pairingPrompt"

export const useStoreCardActions = (
  request?: StoreDownloadRequest, swipeHost?: DownloadPackageSwipeHost, disabledLabel?: string,
) => {
  const { startAppDownload } = useStartAppDownload()
  const task = useAppsHook.useSelector(state => request ? state[request.id] : undefined)
  const disabled = disabledLabel !== undefined
  const available = useRsdStreamAvailable(!!request && canDirectlyInstallStoreApp(request.store))
  const active = task && task.status !== "completed" && task.status !== "deleted" &&
    (task.down || task.status === "fetching")
  const directInstall = active ? task.down?.installMode === "stream" : available
  const waiting = directInstall && task?.status === "fetching"
  const matchesTask = !!(request && task?.down && matchesStoreDownload(task.down, request))
  const canCancel = waiting && matchesTask
  const pauseLabel = !directInstall || !matchesTask ? undefined : task?.status === "systemPaused" ? tr("请在主屏幕继续")
    : task?.status === "paused" ? tr("继续") : undefined
  const systemPaused = matchesTask && task?.status === "systemPaused"
  const startDownload = () => {
    if (!request || disabled) return
    HapticFeedback.mediumImpact()
    return startAppDownload(request)
  }
  return {
    button: request && <StoreDownloadButton request={request} directInstall={directInstall} startDownload={startDownload}
      canCancel={canCancel} pauseLabel={pauseLabel} disabledLabel={disabledLabel}
      busy={directInstall && (systemPaused || (waiting && !canCancel) || task?.status === "queued" || task?.status === "installing")} />,
    downloadAction: !disabled && !active && available ? downloadPackageSwipeButton(startDownload, swipeHost) : undefined,
  }
}

function StoreDownloadButton({ request, directInstall, startDownload, canCancel, pauseLabel, busy, disabledLabel }: {
  request: StoreDownloadRequest
  directInstall: boolean
  startDownload: () => Promise<void> | undefined
  canCancel: boolean
  pauseLabel?: string
  busy: boolean
  disabledLabel?: string
}) {
  const preparation = useStoreDownloadPreparation(request)
  const installs = preparation ? preparation === "stream" : directInstall
  const disabled = busy || disabledLabel !== undefined
  const startInstall = async () => {
    if (disabled) return
    HapticFeedback.mediumImpact()
    try {
      await requestStoreDownload({ ...request, installMode: "stream" }, { canStart: ensureDevicePairing })
    } catch (error) {
      await showAlert({ title: tr("无法准备安装"), message: displayError(error, "安装失败，请重试") })
    }
  }
  return (
    <Button action={installs ? startInstall : startDownload} buttonStyle="borderless" disabled={disabled}
      accessibilityLabel={disabledLabel ?? pauseLabel ?? (preparation || canCancel ? tr("取消") : installs ? tr("直接安装") : tr("下载 IPA"))}>
      <DownloadIcon id={request.id} account={request.account} preparing={!!preparation} />
    </Button>
  )
}
