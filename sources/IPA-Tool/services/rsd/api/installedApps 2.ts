import type { AbortSignal } from "scripting"
import { isMacHost } from "../../../polyfill/device"
import { getRsdPairingRevision, openRSDService } from "../session/device"
import { browseInstalledApps, installationProxyService, type InstalledAppRecord } from "../protocol/installationProxy"
import type { RSDConnection } from "../transport/connection"

/** 设备返回的安装记录，不包含 TF 的账号匹配或更新判断。 */
export type { InstalledAppRecord } from "../protocol/installationProxy"

/** 读取已安装的用户 App；传入取消信号时允许建连，否则只复用现有会话。`undefined` 表示不可读，空数组表示确认无结果。 */
export const readInstalledApps = async (
  startupSignal?: AbortSignal,
): Promise<InstalledAppRecord[] | undefined> => {
  if (isMacHost()) return
  const pairingRevision = getRsdPairingRevision()
  let socket: RSDConnection | undefined
  let installed: InstalledAppRecord[] | undefined
  try {
    socket = await openRSDService(installationProxyService, startupSignal, { timeout: 10_000, reuseOnly: !startupSignal })
    installed = await browseInstalledApps(socket, startupSignal)
  } catch {
    return undefined
  } finally {
    await socket?.close().catch(() => {})
  }
  if (!startupSignal?.aborted && pairingRevision === getRsdPairingRevision()) return installed
}
