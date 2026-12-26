import type { AbortSignal } from "scripting"
import { isMacHost } from "../../../polyfill/device"
import { getRsdPairingRevision, openRSDService } from "../session/device"
import { browseInstalledApps, type InstalledAppRecord } from "../protocol/installationProxy"
import { installationProxyService } from "../routes"

/** 设备返回的安装记录，不包含 TF 的账号匹配或更新判断。 */
export type { InstalledAppRecord } from "../protocol/installationProxy"

/** 读取已安装的用户 App；传入取消信号时允许建连，否则只复用现有会话。
 * `undefined` 表示不可读，空列表表示确认无结果；延迟消费前用 `isCurrent()` 检查该次扫描是否仍有效。 */
export const readInstalledApps = async (
  startupSignal?: AbortSignal,
) => {
  if (isMacHost()) return
  const pairingRevision = getRsdPairingRevision()
  try {
    const socket = await openRSDService(installationProxyService, startupSignal, { timeout: 10_000, reuseOnly: !startupSignal })
    const { isCurrent: isSessionCurrent } = socket
    const apps = await browseInstalledApps(socket, startupSignal).finally(() => socket.close().catch(() => {}))
    const isCurrent = () => !startupSignal?.aborted && pairingRevision === getRsdPairingRevision() && isSessionCurrent()
    if (apps && isCurrent()) return { apps, isCurrent }
  } catch {
    return undefined
  }
}
