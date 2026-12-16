import { useEffect } from "scripting"
import { useStartAppDownload } from "./useStartAppDownload"
import { switchTab, Tab } from "./useTabs"
import { notifyAppsFilesChanged } from "../utils/appsFilesStore"
import { importFiles } from "../utils/importFiles"
import { onDownloadShowToast } from "../pages/Download/store/toast"
import type { Store } from "../constants/Platform"
import { tr } from "../localization"
import { displayError } from "../localization/feedback"

export type LaunchRequest = { kind: "fileURLs" | "urls"; payload: string }

interface DownloadRequest {
  id: string
  name: string
  internalVersion: string
  store: Store
}

const handleFileURLs = async (ipaPaths: string[]) => {
  const imported = await importFiles(ipaPaths)
  if (imported?.length) notifyAppsFilesChanged()
  setTimeout(() => {
    switchTab(Tab.Download)
  }, 300)
}

const handleURLs = (
  startAppDownload: ReturnType<typeof useStartAppDownload>["startAppDownload"],
  request: DownloadRequest
) => {
  const download = startAppDownload(request, {
    onBeforeDownload: () => setTimeout(() => {
       onDownloadShowToast.run("loading", tr("正在准备下载..."))
    }, 100),
    onSuccess: () => onDownloadShowToast.run("success", tr("已加入下载任务")),
    onError: error => onDownloadShowToast.run("error", displayError(error, "下载或授权失败，请重试"))
  })
  switchTab(Tab.Download)
  return download
}

export const useLaunchAction = ({ kind, payload }: LaunchRequest) => {
  const { startAppDownload } = useStartAppDownload()
  useEffect(() => {
    void Promise.try(() => kind === "fileURLs"
      ? handleFileURLs(JSON.parse(payload))
      : handleURLs(startAppDownload, JSON.parse(payload))
    ).catch(error => onDownloadShowToast.run("error", kind === "fileURLs"
      ? displayError(error, "无法导入 IPA，请检查文件后重试")
      : displayError(error, "下载或授权失败，请重试")))
  }, [])
}
