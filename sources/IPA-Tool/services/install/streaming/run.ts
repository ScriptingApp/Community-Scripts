import { AbortController, type AbortSignal } from "scripting"
import { PLATFORM } from "../../../constants/Platform"
import { getAppState, setAppState, type DownloadTaskDown } from "../../../hooks/useAppsState"
import type { DownloadExecution } from "../../../modules/download"
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"
import { isDefaultTestFlightTask } from "../../../utils/testFlightIdentity"
import { assertDownloadGuidUnchanged, StoreService, TestFlightService, type TestFlightDownload } from "../../appleStore"
import { currentStoreAccount } from "../../appleStore/runtime/storeAccounts"
import { prepareRsdStreamInstall, readInstalledApps } from "../../rsd"
import { rsdErrorMessage } from "../rsdSetup"
import { prepareStreamPackage } from "./package"
import { createDirectAsset } from "./source"
import { storeStreamSource, type StoreStreamSource } from "./storeSource"

export type StreamSource = TestFlightDownload | StoreStreamSource
const unknownInstall = () => Object.assign(
  new Error(tr("安装结果未知，请先检查主屏幕，不要重复提交。")), { status: "interrupted" },
)

const primeStream = (source: AsyncGenerator<Data>): AsyncIterable<Data> => {
  const first = source.next()
  void first.catch(() => {})
  return {
    async *[Symbol.asyncIterator]() {
      const result = await first
      if (result.done) return
      yield result.value
      yield* source
    },
  }
}

const testFlightSource = (down: DownloadTaskDown, signal: AbortSignal) =>
  new TestFlightService(down.accountEmail!).getDownloadInfo(
    { id: down.id, name: down.name, platform: "ios", bundleId: down.bundleId! },
    { id: down.externalVersionId!, number: down.buildNumber!, version: down.displayVersion!,
      available: true, size: down.totalSize ?? 0 },
    "default", signal,
  )

const refreshStoreSource = async (down: DownloadTaskDown, signal: AbortSignal) => {
  if (currentStoreAccount()?.account !== down.accountEmail)
    throw new Error(tr("请切回原商店账号后重试安装"))
  const appInfo = await StoreService.getAppInfo({
    salableAdamId: Number(down.id), externalVersionId: down.externalVersionId, options: { signal },
  })
  const source = storeStreamSource(appInfo, down.id, down.externalVersionId)
  if (appInfo.bundleId !== down.bundleId || source.buildNumber !== down.buildNumber)
    throw new Error(tr("直装包与目标构建不匹配"))
  return source
}

export const runStreamInstall = (key: string, down: DownloadTaskDown,
  initialDescriptor?: StreamSource,
): DownloadExecution => async run => {
  const { signal, waitForResume, isLocallyPaused, setExternalPause, pauseOnError, progress, commit } = run
  const { accountEmail, bundleId, externalVersionId, buildNumber, displayVersion } = down
  if (!accountEmail || !bundleId || !externalVersionId || !buildNumber || !displayVersion ||
      (down.tf ? !isDefaultTestFlightTask(down) : down.storePlatform !== PLATFORM.IOS))
    throw new Error(tr("直装任务缺少有效的账号或构建信息"))
  const installation = await prepareRsdStreamInstall(signal).catch(error => {
    signal.throwIfAborted()
    throw new Error(rsdErrorMessage(error) ?? tr("无法连接流式安装所需的设备服务，请重试。"), { cause: error })
  })
  const setPossibleCommit = (value: boolean) => {
    if (getAppState(key).down === down) setAppState(key, { installMayHaveCompleted: value || undefined })
  }
  const checkPreviousCommit = async () => {
    if (!getAppState(key).installMayHaveCompleted) return
    const installed = await readInstalledApps(signal)
    signal.throwIfAborted()
    if (!installed?.isCurrent() || installed.apps.some(app => app.bundleId === bundleId && app.build === buildNumber && app.version === displayVersion))
      throw unknownInstall()
    setPossibleCommit(false)
  }
  const sourceController = new AbortController()
  const cancel = () => sourceController.abort(signal.reason)
  signal.addEventListener("abort", cancel)
  let source: AsyncGenerator<Data> | undefined
  try {
    signal.throwIfAborted()
    await checkPreviousCommit()
    const descriptor = initialDescriptor ?? await (down.tf ? testFlightSource(down, signal) : refreshStoreSource(down, signal))
    if ("guid" in descriptor) assertDownloadGuidUnchanged(descriptor.guid, tr("设备 GUID 已改变，未创建 TestFlight 任务"))
    signal.throwIfAborted()
    const asset = createDirectAsset(descriptor.url, descriptor.totalSize, sourceController.signal)
    const plan = await prepareStreamPackage(down, descriptor, descriptor.totalSize, asset.read)
    const { wrapper, metadata, sinf, expandedBytes, wireBytes } = plan
    source = asset.stream(plan.sourceLength, async error => {
      pauseOnError(error)
      await waitForResume(sourceController.signal)
    }, plan.sourceTail)
    const result = await installation.run(
      { wrapper, metadata, sinf, expandedBytes, wireBytes, bundleId, buildNumber, localizedName: down.name },
      plan.stream(primeStream(source), sourceController.signal), event => {
        if (event.phase === "systemPause") setExternalPause(event.paused)
        if (event.phase === "transfer") {
          progress({ downloaded: event.bytes, total: event.total, percent: event.bytes / event.total })
        }
        if (event.phase === "commit") {
          setPossibleCommit(true)
          commit()
        }
      }, { waitForResume, isPaused: isLocallyPaused })
    if (result.kind === "succeeded") return
    if (result.kind === "unknown") throw unknownInstall()
    if (result.kind === "rejected" || result.kind === "cancelled") setPossibleCommit(false)
    if (result.kind === "cancelled") return "cancelled"
    if (result.kind === "rejected") throw new Error(tr("系统拒绝安装"))
    signal.throwIfAborted()
    throw Object.assign(new Error(displayError(result.cause, "直装下载已中断"), { cause: result.cause }), { status: "interrupted" })
  } finally {
    signal.removeEventListener("abort", cancel)
    if (!sourceController.signal.aborted) sourceController.abort()
    await source?.return(undefined).catch(() => {})
    await installation.close()
  }
}
