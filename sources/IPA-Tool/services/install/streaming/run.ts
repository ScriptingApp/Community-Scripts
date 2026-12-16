import { AbortController, Script, type AbortSignal } from "scripting"
import { PLATFORM } from "../../../constants/Platform"
import { getAppState, setAppState, type DownloadTaskDown } from "../../../hooks/useAppsState"
import type { DownloadExecution } from "../../../modules/download"
import { tr } from "../../../localization"
import { isDefaultTestFlightTask } from "../../../utils/testFlightIdentity"
import { assertDownloadGuidUnchanged, StoreService, TestFlightService, type TestFlightDownload } from "../../appleStore"
import { currentStoreAccount } from "../../appleStore/runtime/storeAccounts"
import { ensureLoopbackTunnel, installStreamedPackage, readInstalledApps } from "../../rsd"
import { prepareStreamPackage } from "./package"
import { createDirectAsset } from "./source"
import { storeStreamSource, type StoreStreamSource } from "./storeSource"

export type StreamSource = TestFlightDownload | StoreStreamSource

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
  const { signal, waitForResume, progress, commit } = run
  const { accountEmail, bundleId, externalVersionId, buildNumber, displayVersion } = down
  if (!accountEmail || !bundleId || !externalVersionId || !buildNumber || !displayVersion ||
      (down.tf ? !isDefaultTestFlightTask(down) : down.storePlatform !== PLATFORM.IOS))
    throw new Error(tr("直装任务缺少有效的账号或构建信息"))
  if (Device.isiOSAppOnMac) throw new Error(tr("直接安装需要已配对的 iPhone 或 iPad"))
  if ((await ensureLoopbackTunnel(signal, 30_000))?.ready !== true)
    throw new Error(tr("直接安装需要已配对的 iPhone 或 iPad"))
  signal.throwIfAborted()
  const granted = await Script.requestAccess(["localDevVPN"])
  if (!granted.includes("localDevVPN")) throw new Error(tr("未获得本地设备访问权限"))
  signal.throwIfAborted()
  const setPossibleCommit = (value: boolean) => {
    if (getAppState(key).down === down) setAppState(key, { installMayHaveCompleted: value || undefined })
  }
  if (getAppState(key).installMayHaveCompleted) {
    const installed = await readInstalledApps(signal)
    signal.throwIfAborted()
    if (!installed) throw new Error(tr("安装结果未知，请先检查主屏幕，不要重复提交。"))
    if (installed.some(app => app.bundleId === bundleId && app.build === buildNumber && app.version === displayVersion)) return
    setPossibleCommit(false)
  }
  const descriptor = initialDescriptor ?? await (down.tf ? testFlightSource(down, signal) : refreshStoreSource(down, signal))
  if ("guid" in descriptor) assertDownloadGuidUnchanged(descriptor.guid, tr("设备 GUID 已改变，未创建 TestFlight 任务"))
  const sourceController = new AbortController()
  const cancel = () => sourceController.abort(signal.reason)
  signal.addEventListener("abort", cancel)
  try {
    signal.throwIfAborted()
    const asset = createDirectAsset(descriptor.url, descriptor.totalSize, sourceController.signal)
    const plan = await prepareStreamPackage(down, descriptor, descriptor.totalSize, asset.read)
    const { wrapper, metadata, sinf, expandedBytes, wireBytes } = plan
    const result = await installStreamedPackage(
      { wrapper, metadata, sinf, expandedBytes, wireBytes, bundleId, buildNumber, localizedName: down.name },
      plan.stream(asset.stream(), sourceController.signal), signal, event => {
        if (event.phase === "transfer") {
          progress({ downloaded: event.bytes, total: event.total, percent: event.bytes / event.total })
        }
        if (event.phase === "commit") {
          setPossibleCommit(true)
          commit()
        }
      }, () => waitForResume(sourceController.signal))
    if (result.kind === "succeeded") return
    if (result.kind === "unknown")
      throw Object.assign(new Error(tr("安装结果未知，请先检查主屏幕，不要重复提交。")), { status: "interrupted" })
    if (result.kind === "rejected" || result.kind === "cancelled") {
      setPossibleCommit(false)
      if (result.kind === "cancelled") return "cancelled"
      throw new Error(tr("系统拒绝安装"))
    }
    signal.throwIfAborted()
    throw Object.assign(new Error(tr("直装下载已中断"), { cause: result.cause }), { status: "interrupted" })
  } finally {
    signal.removeEventListener("abort", cancel)
    if (!sourceController.signal.aborted) sourceController.abort()
  }
}
