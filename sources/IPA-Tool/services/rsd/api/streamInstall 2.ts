import type { AbortSignal } from "scripting"
import { hasRsdServices, onRsdServicesChanged, openRSDService, requireRsdServices, reserveRsdInstall, subscribeHomeInstallControl } from "../session/device"
import { installCoordinationService, installStream, type StreamInstallAsset, type StreamInstallEvent, type StreamInstallResult } from "../protocol/streaming/installCoordination"
import { homeInstallService } from "../protocol/streaming/homeInstallControl"

/** 流装输入、进度事件和最终结果，不包含下载队列状态。 */
export type { StreamInstallAsset, StreamInstallEvent, StreamInstallResult } from "../protocol/streaming/installCoordination"

const services = [installCoordinationService, homeInstallService]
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

const installStreamedPackage = async (
  asset: StreamInstallAsset, source: AsyncIterable<Uint8Array>, signal: AbortSignal,
  onEvent: (event: StreamInstallEvent) => void, beforeWrite?: (signal: AbortSignal) => Promise<void>,
): Promise<Awaited<ReturnType<typeof installStream>>> => {
  const control = await subscribeHomeInstallControl(asset.bundleId, signal)
  try {
    const socket = await openRSDService(installCoordinationService, control.signal, { timeout: 30_000, reuseOnly: true })
    return await installStream(socket, asset, source, control.signal, onEvent, () => control.waitForResume(beforeWrite))
  } finally {
    await control.close()
  }
}

/** 准备流式安装，无需先下载完整 IPA；`run` 逐批消费已封装的字节，退出时必须调用 `close`。 */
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
      beforeWrite?: (signal: AbortSignal) => Promise<void>,
    ) => {
      if (closed) return Promise.reject(new Error("RSD_OPERATION_CLOSED"))
      return pending ??= installStreamedPackage(asset, source, signal, onEvent, beforeWrite)
    },
    close: async () => {
      closed = true
      await pending?.catch(() => {})
      release()
    },
  }
}
