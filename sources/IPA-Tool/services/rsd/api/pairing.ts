import type { AbortSignal } from "scripting"
import type { PairingKind } from "../routes"
import { getRsdConnectionKind, invalidatePairing, isRsdSupported, onRsdServicesChanged, pairLocalDevice, reconfigurePairing, validatePairing, type PairingProgress } from "../session/device"
import { clearPairing, clearPairingTarget, parsePairingFile, readPairing, savePairing, type StoredPairing } from "../session/pairingStore"

/** 订阅本机配对变更；回调在会话清理后触发，返回取消订阅函数。 */
export { onRsdPairingChanged } from "../session/device"
/** 订阅当前使用的配对类型变化；断线时传入 `undefined`。返回取消订阅函数，不主动建连。 */
export const onRsdConnectionChanged = (listener: (active: PairingKind | undefined) => void) => {
  let previous = getRsdConnectionKind()
  return onRsdServicesChanged(() => {
    const current = getRsdConnectionKind()
    if (previous === current) return
    previous = current
    listener(current)
  })
}
/** 本机配对资料的两种类型，remote 表示本机 RemotePairing。 */
export type { PairingKind } from "../routes"
/** 供调用方展示配对阶段和剩余时间的事件类型。 */
export type { PairingProgress, PairingStage } from "../session/device"
/** 可导入的配对记录最大字节数，供调用方在读取文件前做预检。 */
export { pairingFileLimit } from "../session/pairingStore"

/** 判断本机是否有有效的配对记录，不检查隧道是否在线。 */
export const isRsdPaired = () => readPairing() !== undefined

/** 返回两种资料的保存状态和当前通过认证及 RSD 发现的连接类型，不主动建立连接。 */
export const getRsdPairingState = () => {
  const record = readPairing()
  return { classic: !!record?.classic, remote: record?.identifier !== undefined, active: getRsdConnectionKind() }
}

/** 发起本机配对，报告阶段及可用的截止时间；验证成功后才保存，支持取消。 */
export const pairRsdDevice = (signal: AbortSignal, onStage: PairingProgress) => reconfigurePairing(async active => {
  if (!isRsdSupported()) throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE")
  if (readPairing()?.identifier !== undefined) throw new Error("RSD_ALREADY_PAIRED")
  const record = await pairLocalDevice(active, onStage)
  active.throwIfAborted()
  onStage("verifying")
  await validatePairing(record, active)
}, 240_000, signal)

/** 解析并验证配对记录；指定类型时仅验证并更新该类型。失败或提交前取消，不替换原记录、端点缓存或现有会话。 */
export const importRsdPairing = async (bytes: Uint8Array, kind?: PairingKind, signal?: AbortSignal) => {
  signal?.throwIfAborted()
  const record = parsePairingFile(bytes, kind)
  await reconfigurePairing(active => validatePairing(record, active), 60_000, signal)
}

/** 返回指定类型配对资料的 JSON；省略类型时包含全部资料，不包含端点缓存，缺少所选资料时抛错。 */
export const exportRsdPairing = (kind?: PairingKind) => {
  const record = readPairing()
  if (!record || kind === "classic" && !record.classic || kind === "remote" && !record.identifier)
    throw new Error("RSD_UNPAIRED")
  return JSON.stringify({
    ...(kind !== "classic" && record.identifier && { identifier: record.identifier, private_key: record.privateKey }),
    ...(kind !== "classic" && record.altIrk && { alt_irk: record.altIrk }),
    ...(kind !== "remote" && record.classic && { classic: record.classic }),
  }, null, 2)
}

/** 删除指定类型的本机资料；省略类型时全部删除。关闭使用该资料的会话，安装或配对变更期间拒绝。 */
export const removeRsdPairing = (kind?: PairingKind) => reconfigurePairing(async () => {
  const record = readPairing()
  if (kind && !(kind === "classic" ? record?.classic : record?.identifier)) return
  let remaining: StoredPairing | undefined
  if (kind === "remote" && record?.classic) remaining = { classic: record.classic }
  if (kind === "classic" && record?.identifier !== undefined)
    remaining = { identifier: record.identifier, privateKey: record.privateKey, ...(record.altIrk && { altIrk: record.altIrk }) }
  if (remaining) savePairing(remaining)
  if (!remaining && !clearPairing()) throw new Error("RSD_PAIRING_REMOVE_FAILED")
  if (kind !== "classic") clearPairingTarget()
  await invalidatePairing(kind)
})
