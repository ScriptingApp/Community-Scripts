import type { AbortSignal } from "scripting"
import { hasRsdServices, onRsdServicesChanged, openRSDService, requireRsdServices, reserveRsdInstall, subscribeHomeInstallControl } from "../session/device"
import { installStream, type StreamInstallAsset, type StreamInstallEvent as InstallCoordinationEvent, type StreamInstallResult } from "../protocol/streaming/installCoordination"
import { homeInstallService, installCoordinationService } from "../routes"

/** 流装输入和最终结果，不包含下载队列状态。 */
export type { StreamInstallAsset, StreamInstallResult } from "../protocol/streaming/installCoordination"

/** 流装进度、提交及主屏幕暂停变化；主屏幕事件只针对当前安装的 App。 */
export type StreamInstallEvent = InstallCoordinationEvent | { phase: "systemPause"; paused: boolean }

const services = [installCoordinationService, homeInstallService] as const
/** 判断当前会话是否已具备流式安装及主屏幕控制能力，不主动建立连接。 */
export const isRsdStreamAvailable = () => hasRsdServices(services)
/** 仅在流装可用性变化时通知；返回取消订阅函数，不会立即回调当前状态。 */
export const onRsdStreamAvailabilityChange = (listener: (available: boolean) => void) => {
  let previous = isRsdStreamAvailable()
  return onRsdServicesChanged(() => {
    const available = isRsdStreamAvailable()
    if (previous === available) return
    previous = available
    listener(available)
  })
}

type LocalPause = {
  waitForResume: (signal: AbortSignal) => Promise<void>
  isPaused: () => boolean
}

const installStreamedPackage = async (
  asset: StreamInstallAsset, source: AsyncIterable<Uint8Array>, signal: AbortSignal,
  onEvent: (event: StreamInstallEvent) => void, localPause?: LocalPause,
): Promise<Awaited<ReturnType<typeof installStream>>> => {
  const control = await subscribeHomeInstallControl(asset.bundleId, signal, paused => {
    void Promise.try(() => onEvent({ phase: "systemPause", paused }))
      .catch(() => console.warn("RSD_STREAM_STATUS_LISTENER_FAILED"))
  })
  try {
    const socket = await openRSDService(installCoordinationService, control.signal, { timeout: 30_000, reuseOnly: true })
    const waitForLocalResume = localPause && ((signal: AbortSignal) => localPause.waitForResume(signal))
    return await installStream(socket, asset, source, control.signal, onEvent, () => control.waitForResume(waitForLocalResume),
      () => control.isPaused() || localPause?.isPaused() === true)
  } finally {
    await control.close()
  }
}

/** 准备流式安装；`run` 逐批消费已封装的字节，可传入本机暂停状态和恢复等待函数，退出时必须调用 `close`。 */
export const prepareRsdStreamInstall = async (signal: AbortSignal) => {
  signal.throwIfAborted()
  const release = reserveRsdInstall()
  try {
    await requireRsdServices(services, signal)
  } catch (error) {
    release()
    throw error
  }
  let pending: Promise<StreamInstallResult> | undefined
  let closed = false
  return {
    run: (
      asset: StreamInstallAsset, source: AsyncIterable<Uint8Array>, onEvent: (event: StreamInstallEvent) => void,
      localPause?: LocalPause,
    ) => {
      if (closed) return Promise.reject(new Error("RSD_OPERATION_CLOSED"))
      return pending ??= installStreamedPackage(asset, source, signal, onEvent, localPause)
    },
    close: async () => {
      closed = true
      await pending?.catch(() => {})
      release()
    },
  }
}
