import type { AbortSignal } from "scripting"
import { invalidatePairing, isRsdSupported, pairLocalDevice, reconfigurePairing, validatePairing, type PairingProgress } from "../session/device"
import { clearPairing, clearPairingTarget, parsePairingFile, readPairing } from "../session/pairingStore"

/** 订阅本机配对变更；回调在会话清理后触发，返回取消订阅函数。 */
export { onRsdPairingChanged } from "../session/device"
/** 供调用方展示配对阶段和剩余时间的事件类型。 */
export type { PairingProgress, PairingStage } from "../session/device"
/** 可导入的配对记录最大字节数，供调用方在读取文件前做预检。 */
export { pairingFileLimit } from "../session/pairingStore"

/** 判断本机是否有有效的配对记录，不检查隧道是否在线。 */
export const isRsdPaired = () => readPairing() !== undefined

/** 发起本机配对，报告阶段及可用的截止时间；验证成功后才保存，支持取消。 */
export const pairRsdDevice = (signal: AbortSignal, onStage: PairingProgress) => reconfigurePairing(async active => {
  if (!isRsdSupported()) throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE")
  if (isRsdPaired()) throw new Error("RSD_ALREADY_PAIRED")
  const record = await pairLocalDevice(active, onStage)
  active.throwIfAborted()
  onStage("verifying")
  await validatePairing(record, active)
}, 240_000, signal)

/** 解析并验证配对记录；解析或验证失败不替换原记录、端点缓存或现有会话。 */
export const importRsdPairing = async (bytes: Uint8Array) => {
  const record = parsePairingFile(bytes)
  await reconfigurePairing(signal => validatePairing(record, signal), 60_000)
}

/** 返回当前配对记录的 JSON，不包含端点缓存；尚未配对时抛错。 */
export const exportRsdPairing = () => {
  const record = readPairing()
  if (!record) throw new Error("RSD_UNPAIRED")
  return JSON.stringify({
    identifier: record.identifier,
    private_key: record.privateKey,
    ...(record.altIrk && { alt_irk: record.altIrk }),
  }, null, 2)
}

/** 删除本机配对及端点缓存并关闭现有会话；安装或其他配对变更进行中时拒绝。 */
export const removeRsdPairing = () => reconfigurePairing(async () => {
  if (!clearPairing()) throw new Error("RSD_PAIRING_REMOVE_FAILED")
  clearPairingTarget()
  await invalidatePairing()
})
