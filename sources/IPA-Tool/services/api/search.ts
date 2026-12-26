import { AbortController } from "scripting"
import type { AppSearchSuccess, ITunesSearchResultItem, SearchAppParams } from "../../types/appStore"
import { currencyCodeToSymbol, raceWithAbort } from "../tool"
import { PLATFORM, type Store } from "../../constants/Platform"
import { getAppCardCache, putAppCardCache } from "../../modules/AppCardCacheDB"
import { StoreService } from "../appleStore"
import { formatAppIconUrl } from "../appleStore/runtime/artwork"
import { apiGetAppInfo, apiGetPlatformApp, formatAppInfoCard } from "./appInfo"
import { tr } from "../../localization"
import { captureCacheWrite } from "../../utils/cacheWriteScope"

export type SearchQuery =
  | { type: "keyword"; term: string }
  | { type: "appId"; appId: string }
  | { type: "appId + versionId"; appId: string; versionId: string }

type SearchOptions = {
  store: Store
  entity: SearchAppParams["entity"]
  limit: number
  signal: AbortController["signal"]
}

/** 后台逐条保存当前 iOS 卡片结果，不阻塞搜索结果展示。 */
const cacheSearchResults = (results: AppSearchSuccess[], store: Store, cacheWrite: ReturnType<typeof captureCacheWrite>) => {
  if (store.platform !== PLATFORM.IOS) return results

  void cacheWrite.write(async () => {
    for (const result of results) {
      if (!cacheWrite.isCurrent()) return
      await putAppCardCache(result, store.country)
    }
  }).catch(() => {})

  return results
}

/** 普通 iOS App ID 搜索优先读取卡片缓存。 */
const getCachedAppIdResult = async (query: SearchQuery, store: Store) => {
  if (query.type !== "appId" || store.platform !== PLATFORM.IOS) return null
  return getAppCardCache(query.appId, store.country).catch(() => null)
}

/** 返回 iTunes 结果中可用的最大尺寸图标。 */
const getITunesArtwork = (app: ITunesSearchResultItem) => {
  const artwork = app.artworkUrl512 ?? app.artworkUrl100 ?? app.artworkUrl60
  return formatAppIconUrl(artwork)
}

/** 将 iTunes 协议结果映射为公开搜索结果。 */
const mapITunesSearchResult = (app: ITunesSearchResultItem): AppSearchSuccess => ({
  id: String(app.trackId),
  name: app.trackName ?? app.trackCensoredName ?? "",
  icon: getITunesArtwork(app),
  category: app.genres?.join(" • ") ?? app.primaryGenreName ?? "",
  version: app.version,
  size: Number(app.fileSizeBytes) || 0,
  currency: app.currency,
  price: app.formattedPrice ?? (app.price > 0
    ? `${currencyCodeToSymbol(app.currency)}${app.price.toFixed(2)}`
    : "Free"),
  averageUserRating: Number((app.averageUserRating ?? 0).toFixed(1)),
  userRatingCount: app.userRatingCount ?? 0,
  minimumOsVersion: app.minimumOsVersion ?? "",
  description: app.description ?? "",
})

/** 创建业务可识别并静默处理的主动取消错误。 */
const createAbortError = () => {
  const error = new Error(tr("请求已取消"))
  error.name = "AbortError"
  return error
}

/** 确保 App ID 搜索来源返回非空结果。 */
const ensureAppIdResults = async (sourceName: string, promise: Promise<AppSearchSuccess[]>) => {
  const results = await promise
  if (!results.length) throw new Error(tr("{0} 未找到应用", sourceName))
  return results
}

/** 汇总 App ID 双来源全部失败后的错误信息。 */
const getAppIdSearchErrorMessage = (error: unknown) => {
  if (error instanceof AggregateError) {
    return error.errors
      .map((item: unknown) => item instanceof Error ? item.message : String(item))
      .filter(Boolean)
      .join("; ") || tr("请检查搜索内容是否正确")
  }
  if (error instanceof Error) return error.message
  return tr("请检查搜索内容是否正确")
}

/** 执行关键字搜索。 */
const searchKeyword = async (
  query: Extract<SearchQuery, { type: "keyword" }>,
  options: SearchOptions,
) => {
  const results = await StoreService.searchApps({
    term: query.term,
    country: options.store.country,
    entity: options.entity,
    limit: options.limit,
  }, options.signal)
  return results.map(mapITunesSearchResult)
}

/** 执行 App ID 的官方下载信息搜索。 */
const searchAppInfo = async (
  appId: string,
  versionId: string | undefined,
  store: Store,
  signal: AbortController["signal"],
) => {
  const { appInfo } = await apiGetAppInfo(appId, versionId, { signal }, store)
  signal.throwIfAborted()
  return [formatAppInfoCard(appInfo)]
}

/** 将平台完整数据直接转换为搜索结果。 */
const searchPlatformApp = async (
  appId: string,
  store: Store,
  signal: AbortController["signal"],
) => {
  const data = await apiGetPlatformApp({ appId, store, signal })
  signal.throwIfAborted()
  return data ? [data] : []
}

const raceAppIdSearch = async (appId: string, { store, signal }: SearchOptions) => {
  const official = new AbortController()
  const platform = new AbortController()
  const abort = () => {
    official.abort()
    platform.abort()
  }
  signal.addEventListener("abort", abort)
  try {
    return await raceWithAbort([
      {
        promise: ensureAppIdResults(tr("官方下载接口"), searchAppInfo(appId, undefined, store, official.signal)),
        controller: official,
      },
      {
        promise: ensureAppIdResults(tr("Apple 平台接口"), searchPlatformApp(appId, store, platform.signal)),
        controller: platform,
      },
    ])
  } finally {
    signal.removeEventListener("abort", abort)
  }
}

/** 按关键字、App ID 或 App ID 加版本 ID 执行搜索。 */
export const apiSearch = async (query: SearchQuery, options: SearchOptions) => {
  const { store, signal } = options
  const cacheWrite = captureCacheWrite("appCards")

  try {
    signal.throwIfAborted()
    const cached = await getCachedAppIdResult(query, store)
    signal.throwIfAborted()
    if (cached) return [cached]

    switch (query.type) {
      case "keyword": {
        const results = await searchKeyword(query, options)
        signal.throwIfAborted()
        return cacheSearchResults(results, store, cacheWrite)
      }

      case "appId + versionId":
        // App ID 加版本 ID 搜索直接请求 AppInfo，内部经过版本 ID 守卫。
        return await ensureAppIdResults(
          tr("官方下载接口"),
          searchAppInfo(query.appId, query.versionId, store, signal),
        )

      case "appId": {
        const results = await raceAppIdSearch(query.appId, options)
        signal.throwIfAborted()
        return cacheSearchResults(results, store, cacheWrite)
      }
    }
  } catch (error) {
    if (signal.aborted) throw createAbortError()
    throw new Error(getAppIdSearchErrorMessage(error))
  }
}
