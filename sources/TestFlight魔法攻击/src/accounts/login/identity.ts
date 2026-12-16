import { logStoreLogin } from "./log"

const identityKey = "store-login.identity.v1"
export const amdStateKey = "store-login.amd.v1"
const resetKey = "store-login.reset.v1"
type Identity = { guid: string; hostUUID: string }

const removeIdentity = (): void => {
  for (const key of [identityKey, amdStateKey]) {
    if (Keychain.contains(key) && !Keychain.remove(key)) throw new Error("无法重置登录设备，请稍后重试")
  }
}
export const readLoginIdentity = (): Identity => {
  const raw = Keychain.get(identityKey)
  if (raw) { logStoreLogin("identity-reused"); return JSON.parse(raw) as Identity }
  // 身份不存在时旧 AMD 也不能复用。
  if (Keychain.contains(amdStateKey) && !Keychain.remove(amdStateKey)) throw new Error("无法清理旧设备验证状态")
  const identity = { guid: UUID.string().replace(/-/g, "").slice(0, 12).toUpperCase(), hostUUID: UUID.string() }
  if (!Keychain.set(identityKey, JSON.stringify(identity))) throw new Error("无法保存登录设备标识")
  logStoreLogin("identity-created")
  return identity
}
// 仅用户主动重置登录时清理；登录失败不改变共享设备身份。
export const clearLoginIdentity = (): void => {
  removeIdentity()
  if (Keychain.contains(resetKey) && !Keychain.remove(resetKey)) throw new Error("无法清理登录设备重置记录")
}
