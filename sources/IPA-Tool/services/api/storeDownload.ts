import { AbortController, useCallback } from "scripting"
import { AppConfig } from "../../constants/AppConfig"
import { PLATFORM, type Store } from "../../constants/Platform"
import { downloadCleanupReady, getAppState, setAppState, setAppStatus, type DownloadTaskDown } from "../../hooks/useAppsState"
import { createGlobalState } from "../../modules/createGlobalStateUtils"
import { downloadMaterials } from "../../modules/DownloadMaterials"
import type { DownloadStatus } from "../../modules/download"
import { notifyAppsFilesChanged } from "../../utils/appsFilesStore"
import { ipaPath, zipPath } from "../../utils/downloadPaths"
import { isTestFlightPackage } from "../../utils/testFlightPackage"
import { apiGetAppInfo } from "./appInfo"
import { currentStoreAccount, storeAccountRevision } from "../appleStore/runtime/storeAccounts"
import { assertDownloadTaskAvailable, startDownload } from "../downloadService"
import { downloadMaterialKey, readStoreAuthorization } from "../downloadMaterials"
import { storeStreamSource } from "../install/streaming/storeSource"
import { tr } from "../../localization"

export type StoreDownloadRequest = {
  id: string
  name: string
  internalVersion?: string
  store: Store
  icon?: string
  account?: string
  installMode?: "stream"
}

type StorePreparation = {
  controller: AbortController
  originalStatus: DownloadStatus
  account: string
  revision: number
  request: StoreDownloadRequest
}

const preparing = createGlobalState(
  (state: ReadonlyMap<string, StorePreparation>, { id, pending }: { id: string; pending?: StorePreparation }) => {
    const next = new Map(state)
    if (pending) next.set(id, pending)
    else next.delete(id)
    return next
  },
  new Map<string, StorePreparation>(),
)

export const useStoreDownloadPreparation = ({ id, account, internalVersion, store: { platform } }: StoreDownloadRequest) =>
  preparing.useSelector(useCallback((state: ReadonlyMap<string, StorePreparation>) => {
    const pending = state.get(id)
    if (!pending || (account && pending.account !== account) ||
        pending.request.store.platform !== platform || pending.request.internalVersion !== internalVersion) return
    return pending.request.installMode ?? "download"
  }, [id, account, internalVersion, platform]))

export const canDirectlyInstallStoreApp = (store: Store) => store.platform === PLATFORM.IOS && !Device.isiOSAppOnMac

export const matchesStoreDownload = (down: DownloadTaskDown, request: StoreDownloadRequest, account = request.account) =>
  !down.tf && (!account || down.accountEmail === account) &&
  down.storePlatform === request.store.platform &&
  (request.internalVersion ? down.externalVersionId === request.internalVersion : down.storeRequestedLatest === true)

export const requestStoreDownload = async (
  request: StoreDownloadRequest,
  { canStart, onBeforeDownload }: { canStart?: () => boolean; onBeforeDownload?: () => void } = {},
): Promise<boolean> => {
  const { id, internalVersion, store, icon, installMode } = request
  const stream = installMode === "stream"
  if (stream && !canDirectlyInstallStoreApp(store)) throw new Error(tr("直接安装仅支持设备上的 iOS App"))
  assertDownloadTaskAvailable(id)
  const auth = currentStoreAccount()
  if (!auth) throw new Error(tr("请先登录"))
  if (request.account && request.account !== auth.account) throw new Error(tr("Apple 账号已切换，请重新下载"))
  const revision = storeAccountRevision()
  const pending = preparing.getState().get(id)
  if (pending) {
    if (pending.account !== auth.account || pending.revision !== revision ||
        pending.request.store.platform !== store.platform || pending.request.internalVersion !== internalVersion)
      throw new Error(tr("已有其他账号、平台或版本的请求正在准备下载"))
    if (pending.request.installMode !== installMode)
      throw new Error(tr("此 App 已有下载或安装任务，请在「下载」页查看"))
    preparing.dispatchState({ id })
    pending.controller.abort()
    if (!stream && getAppState(id).status === "fetching") setAppStatus(id, pending.originalStatus)
    return false
  }

  const { down: previous, status } = getAppState(id)
  const hasPartial = previous && !stream && !previous.installMode && status === "failed" && FileManager.existsSync(zipPath(previous))
  const hasExisting = previous && status !== "completed" && (stream || previous.installMode || status !== "failed" || hasPartial)
  const stopping = hasExisting && (status === "downloading" || (stream && status === "fetching"))
  if (!stopping && canStart?.() === false) return false
  if (hasExisting) {
    if (!matchesStoreDownload(previous, request, auth.account))
      throw new Error(tr("已有其他账号、平台或版本的任务，请在下载页继续或删除该任务"))
    if (previous.installMode !== installMode) throw new Error(tr("此 App 已有下载或安装任务，请在「下载」页查看"))
    if (stream) {
      if (status && ["fetching", "downloading", "paused", "interrupted", "failed", "cancelled"].includes(status))
        startDownload(id, previous)
      return false
    }
    if (status !== "downloading") onBeforeDownload?.()
    startDownload(id, previous)
    return true
  }

  const controller = new AbortController()
  const checkRequest = () => {
    controller.signal.throwIfAborted()
    const current = getAppState(id)
    if (current.down !== previous || current.status !== (stream ? status : "fetching"))
      throw new Error(tr("下载准备已结束"))
    if (storeAccountRevision() !== revision || currentStoreAccount()?.account !== auth.account)
      throw new Error(tr("Apple 账号已切换，请重新下载"))
    assertDownloadTaskAvailable(id)
  }

  preparing.dispatchState({ id, pending: {
    controller, account: auth.account, revision, request, originalStatus: status === "deleted" ? "pending" : status ?? "pending",
  } })
  if (!stream) setAppStatus(id, "fetching")
  let streamTask: DownloadTaskDown | undefined
  try {
    onBeforeDownload?.()
    const { appInfo } = await apiGetAppInfo(id, internalVersion, { signal: controller.signal }, store)
    checkRequest()
    if (!stream && status === "completed" && previous?.externalVersionId &&
        matchesStoreDownload(previous, { ...request, internalVersion: appInfo.externalVersionId }, auth.account)) {
      setAppStatus(id, "completed")
      return false
    }

    const down: DownloadTaskDown = {
      url: appInfo.url, id, name: appInfo.name, totalSize: appInfo.fileSize, folder: AppConfig.file.folder,
      displayVersion: appInfo.displayVersion, externalVersionId: appInfo.externalVersionId,
      bundleId: appInfo.bundleId, icon: icon ?? appInfo.icon, accountEmail: auth.account, storePlatform: store.platform,
      storeRequestedLatest: !internalVersion || undefined,
    }
    if (stream) {
      const descriptor = storeStreamSource(appInfo, id, internalVersion)
      streamTask = { ...down, installMode, url: "", buildNumber: descriptor.buildNumber, totalSize: descriptor.totalSize }
      if (status === "completed") notifyAppsFilesChanged()
      setAppState(id, { down: streamTask, status: "fetching", errorMessage: undefined,
        localPath: undefined, localSize: undefined, installMayHaveCompleted: undefined })
      startDownload(id, streamTask, true, descriptor)
      return true
    }
    await downloadCleanupReady
    checkRequest()
    const targetPath = ipaPath(down)
    if (FileManager.existsSync(targetPath) && isTestFlightPackage(targetPath))
      throw new Error(tr("已有同名 TestFlight IPA，请先移走旧文件"))
    if (FileManager.existsSync(zipPath(down)))
      throw new Error(tr("已有同名临时 ZIP，请先移走旧文件"))
    const materialKey = downloadMaterialKey(down)
    const { sinf, metadata } = readStoreAuthorization(appInfo.sinf, appInfo.metadata)
    if (!materialKey) throw new Error(tr("商店下载响应缺少有效授权材料"))
    await downloadMaterials.put(materialKey, { sinf: sinf.toBase64String(), metadata, dpInfo: null })
    checkRequest()

    if (status === "completed") notifyAppsFilesChanged()
    setAppState(id, { down, errorMessage: undefined })
    startDownload(id, down)
    return true
  } catch (error) {
    if (controller.signal.aborted) return false
    const current = getAppState(id)
    const failure: Error & { status?: DownloadStatus } = error instanceof Error ? error : new Error(String(error))
    if (current.status === "fetching" && (!stream || (!!streamTask && current.down === streamTask)))
      setAppStatus(id, failure.status ?? "failed", failure.message)
    else if (!stream) return false
    throw error
  } finally {
    if (preparing.getState().get(id)?.controller === controller) preparing.dispatchState({ id })
  }
}
