import { Button } from "scripting"
import { useAppsHook } from "../hooks/useAppsState"
import { useRsdStreamAvailable } from "../hooks/useRsdStreamAvailable"
import { useStartAppDownload } from "../hooks/useStartAppDownload"
import { tr } from "../localization"
import { displayError, showAlert } from "../localization/feedback"
import DownloadIcon from "./DownloadIcon"
import { canDirectlyInstallStoreApp, matchesStoreDownload, requestStoreDownload, useStoreDownloadPreparation,
  type StoreDownloadRequest } from "../services/api/storeDownload"
import { downloadPackageSwipeButton } from "./DownloadPackageSwipe"
import { ensureDevicePairing } from "./DevicePairing/pairingPrompt"

export const useStoreCardActions = (request?: StoreDownloadRequest, downloadSwipeSymbol?: string) => {
  const { startAppDownload } = useStartAppDownload()
  const task = useAppsHook.useSelector(state => request ? state[request.id] : undefined)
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
    if (!request) return
    HapticFeedback.mediumImpact()
    return startAppDownload(request)
  }
  return {
    button: request && <StoreDownloadButton request={request} directInstall={directInstall} startDownload={startDownload}
      canCancel={canCancel} pauseLabel={pauseLabel}
      busy={directInstall && (systemPaused || (waiting && !canCancel) || task?.status === "queued" || task?.status === "installing")} />,
    downloadAction: !active && available ? downloadPackageSwipeButton(startDownload, downloadSwipeSymbol) : undefined,
  }
}

function StoreDownloadButton({ request, directInstall, startDownload, canCancel, pauseLabel, busy }: {
  request: StoreDownloadRequest
  directInstall: boolean
  startDownload: () => Promise<void> | undefined
  canCancel: boolean
  pauseLabel?: string
  busy: boolean
}) {
  const preparation = useStoreDownloadPreparation(request)
  const installs = preparation ? preparation === "stream" : directInstall
  const startInstall = async () => {
    if (busy) return
    HapticFeedback.mediumImpact()
    try {
      await requestStoreDownload({ ...request, installMode: "stream" }, { canStart: ensureDevicePairing })
    } catch (error) {
      await showAlert({ title: tr("无法准备安装"), message: displayError(error, "安装失败，请重试") })
    }
  }
  return (
    <Button action={installs ? startInstall : startDownload} buttonStyle="borderless" disabled={busy}
      accessibilityLabel={pauseLabel ?? (preparation || canCancel ? tr("取消") : installs ? tr("直接安装") : tr("下载 IPA"))}>
      <DownloadIcon id={request.id} account={request.account} preparing={!!preparation} />
    </Button>
  )
}
