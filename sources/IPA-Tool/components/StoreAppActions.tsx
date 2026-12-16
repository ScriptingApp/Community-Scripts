import { Button } from "scripting"
import { useAppsHook } from "../hooks/useAppsState"
import { useLoopbackReady } from "../hooks/useLoopbackReady"
import { useStreamInstallEnabled } from "../hooks/useStreamInstallEnabled"
import { useStartAppDownload } from "../hooks/useStartAppDownload"
import { tr } from "../localization"
import { displayError, showAlert } from "../localization/feedback"
import DownloadIcon from "../pages/SearchNext/components/DownloadIcon"
import { canDirectlyInstallStoreApp, requestStoreDownload, useStoreStreamPreparation,
  type StoreDownloadRequest } from "../services/api/storeDownload"
import { downloadPackageSwipeButton } from "./DownloadPackageSwipe"

export function useStoreCardActions(request?: StoreDownloadRequest) {
  const { startAppDownload } = useStartAppDownload()
  const task = useAppsHook.useSelector(state => request ? state[request.id] : undefined)
  const streamInstallEnabled = useStreamInstallEnabled()
  const available = useLoopbackReady(streamInstallEnabled && !!request && canDirectlyInstallStoreApp(request.store))
  const active = task && task.status !== "completed" && task.status !== "deleted" &&
    (task.down || task.status === "fetching")
  const directInstall = active ? task.down?.installMode === "stream" : available
  const startDownload = () => {
    if (!request) return
    HapticFeedback.mediumImpact()
    return startAppDownload(request)
  }
  return {
    button: request && <StoreDownloadButton request={request} directInstall={directInstall} startDownload={startDownload}
      busy={directInstall && (task?.status === "fetching" || task?.status === "queued" || task?.status === "installing")} />,
    downloadAction: !active && available ? downloadPackageSwipeButton(startDownload) : undefined,
  }
}

function StoreDownloadButton({ request, directInstall, startDownload, busy }: {
  request: StoreDownloadRequest
  directInstall: boolean
  startDownload: () => Promise<void> | undefined
  busy: boolean
}) {
  const preparing = useStoreStreamPreparation(request)
  const startInstall = async () => {
    HapticFeedback.mediumImpact()
    try {
      await requestStoreDownload({ ...request, installMode: "stream" })
    } catch (error) {
      await showAlert({ title: tr("无法准备安装"), message: displayError(error, "安装失败，请重试") })
    }
  }
  return (
    <Button action={directInstall ? startInstall : startDownload} buttonStyle="borderless" disabled={preparing || busy}
      accessibilityLabel={directInstall ? tr("直接安装") : tr("下载 IPA")}>
      <DownloadIcon id={request.id} account={request.account} preparing={preparing} />
    </Button>
  )
}
