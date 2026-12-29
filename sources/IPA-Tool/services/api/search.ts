import { AbortController } from "scripting"
import type { AppCardDetails, AppInfo, AppSearchSuccess, SearchAppParams } from "../../types/appStore"
import { raceWithAbort } from "../tool"
import { PLATFORM, type Store } from "../../constants/Platform"
import { putAppCardCache } from "../../modules/AppCardCacheDB"
import { StoreService } from "../appleStore"
import { formatITunesApp } from "../appleStore/runtime/itunesCard"
import { apiGetAppInfo, formatAppInfoCard } from "./appInfo"
import { tr } from "../../localization"
import { captureCacheWrite } from "../../utils/cacheWriteScope"
import { countryCodeToStoreId } from "../../utils/countries"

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

/** 批量补充共享资料，不影响搜索结果展示。 */
const cacheSearchDetails = (
  cards: readonly AppCardDetails[],
  store: Store,
  cacheWrite: ReturnType<typeof captureCacheWrite>,
) => {
  if (!cards.length || store.platform !== PLATFORM.IOS) return
  void cacheWrite.write(() => putAppCardCache(cards, store.country)).catch(() => {})
}

/** 创建业务可识别并静默处理的主动取消错误。 */
const createAbortError = () => {
  const error = new Error(tr("请求已取消"))
  error.name = "AbortError"
  return error
}

/** 确保 App ID 搜索来源返回非空结果。 */
const ensureAppIdResult = async <Result,>(sourceName: string, promise: Promise<Result | null>) => {
  const result = await promise
  if (!result) throw new Error(tr("{0} 未找到应用", sourceName))
  return result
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
  return results.map(formatITunesApp)
}

/** 执行 App ID 的官方下载信息搜索。 */
const searchAppInfo = async (
  appId: string,
  versionId: string | undefined,
  store: Store,
  signal: AbortController["signal"],
) => {
  const { appInfo } = await apiGetAppInfo(appId, versionId, { signal, freshLatest: versionId === undefined }, store)
  signal.throwIfAborted()
  return appInfo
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
    return await raceWithAbort<AppInfo | AppSearchSuccess>([
      {
        promise: ensureAppIdResult(tr("官方下载接口"), searchAppInfo(appId, undefined, store, official.signal)),
        controller: official,
      },
      {
        promise: ensureAppIdResult(tr("Apple 平台接口"),
          StoreService.getPlatformApp({ appId, store, signal: platform.signal })),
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

    switch (query.type) {
      case "keyword": {
        const results = await searchKeyword(query, options)
        signal.throwIfAborted()
        cacheSearchDetails(results, store, cacheWrite)
        return results
      }

      case "appId + versionId":
        return [formatAppInfoCard(await searchAppInfo(query.appId, query.versionId, store, signal))]

      case "appId": {
        const result = await raceAppIdSearch(query.appId, options)
        signal.throwIfAborted()
        if (!("appId" in result)) {
          cacheSearchDetails([result], store, cacheWrite)
          return [result]
        }
        const card = formatAppInfoCard(result)
        if (!result.storefrontId || result.storefrontId !== countryCodeToStoreId(store.country.toUpperCase()))
          return [card]

        const { id, name, icon, lookupKind, size } = card
        cacheSearchDetails([{ id, name, icon, lookupKind, size }], store, cacheWrite)
        return [card]
      }
    }
  } catch (error) {
    if (signal.aborted) throw createAbortError()
    throw new Error(getAppIdSearchErrorMessage(error))
  }
}
