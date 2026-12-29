import { useCallback } from "scripting"
import { requestStoreDownload, type StoreDownloadRequest } from "../services/api/storeDownload"
import { onSearchShowToast } from "../pages/SearchNext/store/toast"
import { sendNotification } from "../utils"
import { getAuthStateSnapshot } from "./useAuth"
import { switchTab, Tab } from "./useTabs"
import { tr } from "../localization"
import { displayError } from "../localization/feedback"
import { ensureDevicePairing } from "../components/DevicePairing/pairingPrompt"

type StartDownloadOptions = {
  onBeforeDownload?: () => void
  onSuccess?: () => void
  onError?: (error: Error) => void
}

export const useStartAppDownload = () => {
  const startAppDownload = useCallback(async (request: StoreDownloadRequest, options?: StartDownloadOptions) => {
    if (!getAuthStateSnapshot().isLoggedIn) {
      onSearchShowToast.run("error", tr("请先登录"))
      setTimeout(() => switchTab(Tab.Settings), 1000)
      options?.onError?.(new Error(tr("未登录")))
      return
    }
    try {
      const started = await requestStoreDownload(request, {
        canStart: ensureDevicePairing,
        onBeforeDownload: options?.onBeforeDownload,
      })
      if (started) options?.onSuccess?.()
    } catch (error) {
      const failure = error instanceof Error ? error : new Error(String(error))
      if (options?.onError) options.onError(failure)
      const message = displayError(failure, "下载或授权失败，请重试")
      if (!options?.onError) onSearchShowToast.run("error", message)
      sendNotification("downloadFailed", message)
    }
  }, [])
  return { startAppDownload }
}
