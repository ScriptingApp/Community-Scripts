import { AbortController } from "scripting"
import { currentStoreAccount, storeAccountRevision, storefrontCode } from "../appleStore/runtime/storeAccounts"
import { PLATFORM, type Store } from "../../constants/Platform"
import { StoreService } from "../appleStore"
import { AppInfoError } from "../appleStore/runtime/errors"
import { formatITunesApp } from "../appleStore/runtime/itunesCard"
import { getAppCardCache, putAppCardCache } from "../../modules/AppCardCacheDB"

import type { AppCardDetails, AppInfo, AppLookupKind, AppSearchSuccess } from "../../types/appStore"
import { tr } from "../../localization"
import { captureCacheWrite } from "../../utils/cacheWriteScope"
import { countryCodeToStoreId } from "../../utils/countries"

interface ApiGetAppInfoOptions {
  signal?: AbortController["signal"]
  freshLatest?: boolean
}

type VersionId = string | number | undefined

const appInfoCache = new Map<string, AppInfo>()
let appInfoCacheRevision = -1
const platformAppCache: Record<string, AppSearchSuccess | null> = {}
type AccountContext = { account: string; revision: number }
const assertAppInfoAccount = ({ account, revision }: AccountContext) => {
  if (storeAccountRevision() !== revision || currentStoreAccount()?.account !== account)
    throw new Error(tr("❌Apple 账号已切换，请重新操作"))
}

/** 将底层 AppInfo 转换为卡片展示数据。 */
export const formatAppInfoCard = (appInfo: AppInfo): AppSearchSuccess => ({
  id: String(appInfo.appId),
  name: appInfo.name,
  description: appInfo.bundleId,
  icon: appInfo.icon,
  category: appInfo.bundleId,
  version: appInfo.displayVersion,
  size: appInfo.fileSize,
  price: "Free",
  averageUserRating: 0,
  userRatingCount: 0,
  minimumOsVersion: appInfo.minimumOsVersion,
  currency: appInfo.currency,
  externalVersionId: appInfo.externalVersionId,
  lookupKind: appInfo.lookupKind,
})

const getPlatformApp = async ({
  appId,
  store,
  signal,
}: {
  appId: string
  store: Store
  signal?: AbortController["signal"]
}): Promise<AppSearchSuccess | null> => {
  const cacheKey = `${appId}_${store.platform}_${store.country}`
  if (Object.hasOwn(platformAppCache, cacheKey)) return platformAppCache[cacheKey]

  const data = await StoreService.getPlatformApp({ appId, store, signal })
  platformAppCache[cacheKey] = data
  return data
}

/** 按地区一次读取一批商店卡片资料；缓存不可用时按未命中处理。 */
export const apiReadAppCardDetails = (appIds: readonly string[], country: string) =>
  getAppCardCache(appIds, country).catch(() => new Map<string, AppCardDetails>())

const getOwnedAppCard = async (
  appId: string,
  country: string,
  revision: number,
  signal?: AbortController["signal"],
) => {
  if (storeAccountRevision() !== revision) return
  const storefront = countryCodeToStoreId(country.trim().toUpperCase())
  const account = currentStoreAccount()
  if (!storefront || !account || storefrontCode(account.storefrontId) !== storefront) return

  const info = await StoreService.getAppInfo({
    salableAdamId: appId,
    externalVersionId: undefined,
    options: { signal, allowPurchase: false },
  }).catch(error => {
    if (error instanceof AppInfoError) return undefined
    throw error
  })
  if (info?.storefrontId !== storefront || String(info.appId) !== appId || storeAccountRevision() !== revision) return
  return formatAppInfoCard(info)
}

/** 查询缺失的商店详情；公开接口无结果时只用已有许可查官方资料。 */
export const apiGetLookupApp = async (
  appId: string,
  country: string,
  signal?: AbortController["signal"],
): Promise<AppSearchSuccess | { lookupKind: AppLookupKind }> => {
  signal?.throwIfAborted()
  const revision = storeAccountRevision()
  const cacheWrite = captureCacheWrite("appCards")
  const results = await StoreService.lookupApp(appId, country, signal)
  signal?.throwIfAborted()
  const lookup = results.find(item => String(item.trackId) === appId)
  const details = lookup ? formatITunesApp(lookup) : await getOwnedAppCard(appId, country, revision, signal)
  signal?.throwIfAborted()
  if (!details) return { lookupKind: "unknown" }
  const card = { ...details, lookupKind: details.lookupKind ?? "unknown" }
  const { id, name, icon, size, lookupKind } = card
  const shared = lookup ? card : { id, name, icon, size, lookupKind }
  await cacheWrite.write(() => putAppCardCache([shared], country, signal)).catch(() => undefined)
  signal?.throwIfAborted()
  return card
}

/** 获取官方 AppInfo；实时 App ID 搜索不读写内存结果。 */
const appCacheInfo = async (
  id: string,
  versionId: VersionId,
  context: AccountContext,
  options?: ApiGetAppInfoOptions,
) => {
  assertAppInfoAccount(context)
  options?.signal?.throwIfAborted()
  if (appInfoCacheRevision !== context.revision) {
    appInfoCache.clear()
    appInfoCacheRevision = context.revision
  }
  const cacheKey = JSON.stringify([context.account, id, versionId])
  const cached = options?.freshLatest ? undefined : appInfoCache.get(cacheKey)

  if (cached) return cached

  const data = await StoreService.getAppInfo({
    salableAdamId: Number(id),
    externalVersionId: versionId,
    options: { signal: options?.signal },
  })

  assertAppInfoAccount(context)
  options?.signal?.throwIfAborted()
  if (!options?.freshLatest) appInfoCache.set(cacheKey, data)
  return data
}

/** 安静地从平台接口获取最新版本 ID。 */
const getPlatformVersionIdSafely = async (
  appId: string,
  store: Store,
  options?: ApiGetAppInfoOptions,
): Promise<VersionId> => {
  const { signal, freshLatest } = options ?? {}
  try {
    const params = { appId, store, signal }
    const data = await (freshLatest ? StoreService.getPlatformApp(params) : getPlatformApp(params))
    return data?.externalVersionId
  } catch (error) {
    // 竞速胜出后必须继续传播取消，不能把取消当成平台接口失败。
    if (signal?.aborted) throw error
    return undefined
  }
}

/** 校验指定版本 ID 的实际平台是否与当前目标平台一致。 */
const validateVersionIdPlatform = async (
  appId: string,
  versionId: VersionId,
  targetPlatform: Store["platform"],
  context: AccountContext,
  options?: ApiGetAppInfoOptions,
) => {
  // 官方接口错误直接向外传播，保留无效版本 ID 的原始错误。
  const data = await appCacheInfo(appId, versionId, context, options)
  const isIosVersion = data.softwarePlatform === "ios"
  const expectsIosVersion = targetPlatform === PLATFORM.IOS

  // 指定版本的平台与当前目标平台一致。
  if (isIosVersion === expectsIosVersion) return

  // 官方返回的平台与当前搜索平台不一致。
  throw new Error(tr("❌指定版本 ID {0} 不属于当前 {1} 平台", versionId, expectsIosVersion ? "iOS" : "tvOS"))
}

/** 获取最终交给官方 AppInfo 请求使用的版本 ID。 */
const guardVersionId = async (
  appId: string,
  versionId: VersionId,
  store: Store,
  context: AccountContext,
  options?: ApiGetAppInfoOptions,
): Promise<VersionId> => {
  const isIos = store.platform === PLATFORM.IOS

  // 指定版本必须先确认实际平台与当前目标平台一致。
  if (versionId) {
    await validateVersionIdPlatform(appId, versionId, store.platform, context, options)
    return versionId
  }

  // iOS 未指定版本时直接交给官方接口处理当前 / 下架 App。
  if (isIos) return

  // tvOS 未指定版本时，通过目标平台接口获取最新版本 ID。
  const platformVersionId = await getPlatformVersionIdSafely(
    appId,
    store,
    options,
  )

  // 平台接口获取到版本 ID，说明当前平台存在可用版本。
  if (platformVersionId) return platformVersionId

  // tvOS 没有有效版本 ID 时无法继续请求官方接口。
  throw new Error(
    tr("❌未能获取 App ID {0} 的 tvOS 版本信息，如果是下架 App 请指定版本 ID 搜索", appId),
  )
}

/** 立即获取指定 App 的下载信息。 */
export const apiGetAppInfo = async (
  id: string,
  appVerId: VersionId,
  options: ApiGetAppInfoOptions | undefined,
  store: Store,
) => {
  const account = currentStoreAccount()?.account
  if (!account)
    throw new Error(tr("❌请先登录，官方接口需要登录；未登录时仅支持查询第三方信息"))
  const context = { account, revision: storeAccountRevision() }
  const versionId = await guardVersionId(id, appVerId, store, context, options)
  const appInfo = await appCacheInfo(id, versionId, context, options)
  return { appId: id, appInfo }
}
