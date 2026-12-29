import { AppResources } from "../../../../constants/AppResources"
import type { TestFlightEnvironment } from "../../../../types/TestFlightEnvironment"
import { tr } from "../../../../localization"

export const testFlightProfile = {
  deviceModel: "Mac16,12",
  deviceName: "IPA-Tool",
  userAgent: "MacAppStore/3.0 OasisBuild/692.1 Oasis/4.4.0 (Macintosh; OS X 27.2; 26B123) AppleWebKit/2625.2.8.11.9 AMS/1 (dt:1) TSE/0",
}

/** 续传只读首次下载使用的共用设备身份，缺值不生成、不请求登录。 */
export const readDownloadGuid = (): string => {
  const guid = Storage.get<string>(AppResources.appleStoreMac)
  if (typeof guid !== "string" || !/^[0-9a-f]{12}$/i.test(guid.replace(/:/g, "")))
    throw new Error(tr("缺少已保存的 Apple 设备 GUID，未继续 TestFlight 下载"))
  return guid
}

export const assertDownloadGuidUnchanged = (guid: string, message: string) => {
  if (guid.replace(/:/g, "").toUpperCase() !== readDownloadGuid().replace(/:/g, "").toUpperCase())
    throw new Error(message)
}

export const getDownloadDeviceIdentifier = (): string => {
  const key = AppResources.testFlightDownloadClientId
  const saved = Storage.get<string>(key)
  if (saved && /^[0-9a-f]{40}$/.test(saved)) return saved
  const seed = Data.fromRawString(UUID.string() + UUID.string())
  if (!seed) throw new Error(tr("无法生成 TestFlight 下载客户端标识"))
  const identifier = Crypto.sha256(seed).toHexString().slice(0, 40).toLowerCase()
  if (!Storage.set(key, identifier)) throw new Error(tr("无法保存 TestFlight 下载客户端标识"))
  return identifier
}

export const testFlightQueryProfile = {
  deviceModel: "iPhone16,1",
  userAgent: "Oasis/4.4.0 OasisBuild/692.1 iOS/27.2 model/iPhone16,1 hwp/t8130 build/24B5110a (6; dt:310) AMS/1 TSE/0",
  target: "iPhone16,1 iPhone15,2",
  ios: "1",
}

type Target = { target: string; ios: string }
const downloadTargets: Record<TestFlightEnvironment, Target> = {
  default: { target: "MacBookPro18,3", ios: "1" },
  iphone: testFlightQueryProfile,
  ipad: { target: "iPad14,9 iPad14,8", ios: "1" },
  mac: { target: testFlightProfile.deviceModel, ios: "0" },
}

export const targetHeaders = ({ target, ios }: Target) => ({
  "X-Apple-TestFlight-iOS": ios,
  "X-Apple-TA-Device": target,
})

export const legacyDownloadHeaders = (environment: TestFlightEnvironment) => ({
  "User-Agent": "MacAppStore/3.0 OasisBuild/692.1 Oasis/4.4.0 (Macintosh; OS X 27.2; 26B5112a) AppleWebKit/2625.2.8.11.6 AMS/1 (dt:1) TSE/0",
  "X-Apple-Product-Type": testFlightProfile.deviceModel,
  "X-Apple-Device-Model": testFlightProfile.deviceModel,
  "X-Apple-Rosetta-Available": "1",
  ...targetHeaders(downloadTargets[environment]),
})
