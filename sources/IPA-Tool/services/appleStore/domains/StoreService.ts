import type { AbortController, RedirectRequest } from "scripting";
import type {
  AppVersionTuple,
  AppSearchSuccess,
  ITunesSearchResultItem,
  SearchAppParams,
  AppInfo,
} from "../../../types/appStore";
import {
  PLATFORM,
  type Platform,
  type Store,
} from "../../../constants/Platform";
import { getMac, request } from "../runtime";
import { AppConfig } from "../../../constants/AppConfig";
import { generateKBSync, SapSignerSession } from "../../../web-sap-signer";
import { plist } from "../../../utils/plist";
import { AuthService } from "./AuthService";
import { storeAccountRevision, storefrontCode, type StoreAccount } from "../runtime/storeAccounts";
import { createCommercePageReader } from "../runtime/commercePurchasePage";
import { queryDaapPurchaseHistory, replayDaapPurchaseHistory } from "../runtime/daapPurchaseHistory";
import { getPurchaseHistoryRequest, setPurchaseHistoryRequest } from "../runtime/purchaseHistoryRequestCache";
import { formatAppInfo } from "../runtime/appInfoFormatter";
import { APPLE_COMMON_HEADERS } from "../runtime/appleHeaders";
import { getDownloadAmdHeaders } from "../runtime/storeAmd";
import {
  AppInfoError,
  PurchaseError,
  getAppleFailureMessage,
  APPLE_FAILURE_CODES,
} from "../runtime/errors";
import { VersionCacheRepository } from "../runtime/VersionCacheRepository";
import { TvVersionCacheRepository } from "../runtime/TvVersionCacheRepository";
import { captureCacheWrite } from "../../../utils/cacheWriteScope";
import type {
  AppleAppInfoResponse,
  AppleAppInfoResponseWithData,
  ApplePurchaseResponse,
} from "../types";
import { VersionService } from "./VersionService";
import { getCacheDate } from "../runtime/versionCacheSupport";
import { formatAppIconUrl } from "../runtime/artwork";
import { tr } from "../../../localization"

export type GetAppInfoOptions = {
  signal?: AbortController["signal"];
};

export type GetAppInfoParams = {
  salableAdamId: string | number;
  externalVersionId: string | number | undefined;
  options?: GetAppInfoOptions;
  rootUrl?: string;
};

type ITunesSearchResponse = {
  resultCount?: number;
  results?: ITunesSearchResultItem[];
};

type VersionCacheRepositoryLike = Pick<
  typeof VersionCacheRepository,
  "read" | "set"
>;

const getVersionCacheRepository = (
  platform: Platform
): VersionCacheRepositoryLike =>
  platform === PLATFORM.TV ? TvVersionCacheRepository : VersionCacheRepository;

type RawPlatformApp = {
  id?: string | number;
  name?: string;
  description?: { standard?: string };
  artwork?: { url?: string };
  genreNames?: string[];
  minimumOSVersion?: string;
  userRating?: { ratingCount?: number; value?: number };
  offers?: Array<{
    priceFormatted?: string;
    assets?: Array<{ size?: number }>;
    version?: { display?: string; externalId?: string | number };
  }>;
};

type PlatformAppResponse = {
  results?: Record<string, RawPlatformApp>;
};

export type PlatformAppRequest = {
  appId: string;
  store: Store;
  signal?: AbortController["signal"];
};

const formatPlatformApp = (
  app: RawPlatformApp,
  appId: string
): AppSearchSuccess => {
  const offer = app.offers?.[0];
  const version = offer?.version;

  return {
    id: String(app.id ?? appId),
    name: app.name ?? "",
    description: app.description?.standard ?? "",
    icon: formatAppIconUrl(app.artwork?.url),
    category: app.genreNames?.join(" • ") ?? "",
    version: version?.display ?? "",
    size: offer?.assets?.[0]?.size ?? 0,
    price: offer?.priceFormatted ?? "Free",
    averageUserRating: Number((app.userRating?.value ?? 0).toFixed(1)),
    userRatingCount: app.userRating?.ratingCount ?? 0,
    minimumOsVersion: app.minimumOSVersion ?? "",
    currency: "",
    externalVersionId: version?.externalId
      ? String(version.externalId)
      : undefined,
  };
};

/** 将 iTunes Lookup 结果转换为搜索卡片使用的统一数据。 */
export const formatLookupApp = (
  app: ITunesSearchResultItem,
  appId: string
): AppSearchSuccess => {
  const artwork = app.artworkUrl512 ?? app.artworkUrl100 ?? app.artworkUrl60;
  const icon = formatAppIconUrl(artwork);
  const price =
    app.formattedPrice ?? (app.price > 0 ? String(app.price) : "Free");

  return {
    id: String(app.trackId ?? appId),
    name: app.trackName ?? app.trackCensoredName ?? "",
    description: app.description ?? "",
    icon,
    lookupKind: app.kind === "software" || app.kind === "mac-software" ? app.kind : "unknown",
    category: app.genres?.join(" • ") ?? app.primaryGenreName ?? "",
    version: app.version ?? "",
    size: Number(app.fileSizeBytes) || 0,
    price,
    averageUserRating: Number((app.averageUserRating ?? 0).toFixed(1)),
    userRatingCount: app.userRatingCount ?? 0,
    minimumOsVersion: app.minimumOsVersion ?? "",
    currency: app.currency ?? "",
  };
};

const mergeVersionList = (
  primary: AppVersionTuple[],
  fallback: AppVersionTuple[]
): AppVersionTuple[] =>
  primary.map(([externalVersionId, bundleVersion]) => {
    const matched = fallback.find(item => item[0] === externalVersionId);
    return [
      externalVersionId,
      bundleVersion === "????" && matched ? matched[1] : bundleVersion,
    ];
  });

const processVersionIdList = (appInfo: AppInfo): AppVersionTuple[] => {
  const { externalVersionIdList, externalVersionId, displayVersion } = appInfo;
  if (!externalVersionIdList.length) {
    return [[String(externalVersionId), displayVersion]];
  }
  return [...externalVersionIdList]
    .reverse()
    .map(id => [
      String(id),
      String(externalVersionId) === String(id) ? displayVersion : "????",
    ]);
};

export class StoreService {
  /** 请求 Apple 下载信息，并保留 CK 刷新和自动购买恢复出口。 */
  static getAppInfo(params: GetAppInfoParams): Promise<AppInfo> {
    return this.#getAppInfo(params, false);
  }

  static async #getAppInfo(params: GetAppInfoParams, purchaseConfirmed: boolean, expectedAccount?: string,
    revision = storeAccountRevision()): Promise<AppInfo> {
    const {
      salableAdamId,
      externalVersionId,
      options,
      rootUrl = "https://downloaddispatch.itunes.apple.com/WebObjects/DownloadDispatch.woa/wa/ent/download",
    } = params;
    options?.signal?.throwIfAborted();
    AuthService.assertActiveAccount(expectedAccount, revision);
    const { dsPersonId, Cookie, storefrontId, account } = await AuthService.login();
    const guid = getMac();
    const isEntDownload = rootUrl.includes(
      "WebObjects/DownloadDispatch.woa/wa/ent/download"
    );
    if (isEntDownload && !dsPersonId) {
      throw new AppInfoError(tr("❌Apple 登录信息缺少 DSID"));
    }
    const data = {
      guid,
      salableAdamId,
      [isEntDownload ? "externalVersionId" : "appExtVrsId"]: externalVersionId,
      ...(isEntDownload
        ? {
            kbsync: await generateKBSync(guid, dsPersonId!, {
              useCache: AppConfig.experimental.sapSignCache,
            }),
            // kbsync 已校验 GUID。主接口的序列号使用同一 GUID 的后四字节。
            serialNumber: Data.fromHexString(
              `54c8b0a988${guid.trim().replace(/:/g, "").slice(4)}`
            )!.toBase64String(),
          }
        : { serialNumber: "0" }),
    };
    const body = String(plist.build(data));
    const headers = {
      ...APPLE_COMMON_HEADERS,
      Cookie: String(Cookie ?? ""),
      "X-Apple-Store-Front": storefrontCode(storefrontId),
      "X-Dsid": String(dsPersonId ?? ""),
      "iCloud-DSID": String(dsPersonId ?? ""),
    };

    const firstUrl = `${rootUrl}?guid=${data.guid}`;
    const amdHeaders = (url: string) =>
      isEntDownload
        ? getDownloadAmdHeaders(url, guid, options?.signal)
        : undefined;
    let redirectRequest: RedirectRequest | undefined;
    const requestOptions = {
      method: "POST",
      body,
      signal: options?.signal,
      headers: { ...headers, ...(await amdHeaders(firstUrl)) },
      handleRedirect: async (nextRequest: RedirectRequest) => {
        redirectRequest = nextRequest;
        return null;
      },
    };

    let response = await request(firstUrl, requestOptions);
    if (response.status === 302) {
      if (!redirectRequest?.url)
        throw new AppInfoError(tr("❌下载信息重定向地址为空"));
      const redirectAmd = await amdHeaders(redirectRequest.url);
      response = await request(redirectRequest.url, {
        method: requestOptions.method,
        body,
        signal: options?.signal,
        headers: { ...headers, ...redirectAmd },
        ...(redirectAmd ? { handleRedirect: async () => null } : {}),
      });
    }
    const dataText = await response.text();
    const responseData = plist.parse(dataText) as AppleAppInfoResponse | null;

    AuthService.assertActiveAccount(account, revision);
    return this.#processAppInfoData(responseData, params, purchaseConfirmed, account, revision);
  }

  /** 处理 Apple 下载信息响应。 */
  static async #processAppInfoData(
    data: AppleAppInfoResponse | null,
    params: GetAppInfoParams,
    purchaseConfirmed: boolean,
    account: string,
    revision: number,
  ): Promise<AppInfo> {
    const { salableAdamId, rootUrl, options } = params;
    options?.signal?.throwIfAborted();
    // Apple 没有返回任何数据。
    if (!data) throw new AppInfoError(tr("❌应用信息为空"));

    const { failureType } = data;

    const errorMessage = getAppleFailureMessage(data.failureType);

    // CK 失效，刷新登录态后重试当前接口。
    if (
      failureType === APPLE_FAILURE_CODES.CK_EXPIRED ||
      failureType === APPLE_FAILURE_CODES.CK_EMPTY_OR_EXPIRED
    ) {
      await AuthService.refreshCookie(account);
      return this.#getAppInfo(params, purchaseConfirmed, account, revision);
    }

    // 未找到许可，购买应用后重试当前接口。
    if (failureType === APPLE_FAILURE_CODES.LICENSE_NOT_FOUND) {
      if (purchaseConfirmed) throw new AppInfoError(tr("❌Apple 已确认购买成功，但仍未返回下载许可"));
      await this.purchaseApp(salableAdamId, options?.signal, account, revision);
      return this.#getAppInfo(params, true, account, revision);
    }

    // 其他 Apple 业务错误直接抛出。
    if (errorMessage) {
      throw new AppInfoError(errorMessage);
    }

    // 主接口没有版本数据时，切换到兜底接口重试。
    const fallbackUrl =
      "https://downloaddispatch.itunes.apple.com/up/backgroundUpdateProduct";
    if (!data.songList?.length && rootUrl !== fallbackUrl) {
      return this.#getAppInfo({ ...params, rootUrl: fallbackUrl }, purchaseConfirmed, account, revision);
    }

    // 兜底接口仍然没有版本数据，直接抛出错误。
    if (!data.songList?.length) {
      throw new AppInfoError(tr("❌这个版本 ID 的应用信息为空"));
    }

    // 数据有效，格式化后返回。
    const formatData = await formatAppInfo(
      data as AppleAppInfoResponseWithData,
      account,
    );
    return formatData;
  }

  /** 搜索 Apple 应用并返回搜索结果。 */
  static async searchApps(
    { term, country, entity, limit }: SearchAppParams,
    signal?: AbortController["signal"]
  ) {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${encodeURIComponent(country)}&entity=${encodeURIComponent(entity)}&explicit=no&limit=${limit}`;
    const response = await request(url, {
      headers: APPLE_COMMON_HEADERS,
      signal,
    });

    const data = (await response.json()) as ITunesSearchResponse;
    return data.results ?? [];
  }

  /** 按 App ID 查询 Apple Lookup 结果。 */
  static async lookupApp(
    appId: string,
    country: string,
    signal?: AbortController["signal"]
  ) {
    const url = `https://itunes.apple.com/lookup?id=${encodeURIComponent(appId)}&country=${encodeURIComponent(country)}`;
    const response = await request(url, {
      headers: APPLE_COMMON_HEADERS,
      signal,
    });
    const data = (await response.json()) as ITunesSearchResponse;
    return data.results ?? [];
  }

  /** 获取指定国家和平台的完整 App 数据；没有数据时返回 null。 */
  static async getPlatformApp({
    appId,
    store,
    signal,
  }: PlatformAppRequest): Promise<AppSearchSuccess | null> {
    const { country, platform } = store;
    const url = `https://uclient-api.itunes.apple.com/WebObjects/MZStorePlatform.woa/wa/lookup?version=2&id=${encodeURIComponent(appId)}&p=mdm-lockup&caller=MDM&platform=${platform}&cc=${encodeURIComponent(country)}`;
    const response = await request(url, {
      headers: APPLE_COMMON_HEADERS,
      signal,
    });
    const data = (await response.json()) as PlatformAppResponse;
    const app = data.results?.[appId];
    return app ? formatPlatformApp(app, appId) : null;
  }

  /** 获取指定平台的版本列表，并使用对应缓存表。 */
  static async getVersions({
    salableAdamId,
    getAppInfo,
    store,
  }: {
    salableAdamId: string;
    getAppInfo: () => Promise<AppInfo>;
    store: Store;
  }) {
    const cacheWrite = captureCacheWrite("versions");
    const cache = getVersionCacheRepository(store.platform);
    const { cacheDate, versions: cached } = await cache.read(salableAdamId);
    if (cached.length && cacheDate === getCacheDate()) return cached;

    const [officialVersions, thirdPartyVersions] = await Promise.all([
      getAppInfo().then(processVersionIdList),
      this.#getThirdPartyVersions(salableAdamId, store.platform),
    ]);

    const versions =
      officialVersions.length >= thirdPartyVersions.length
        ? mergeVersionList(officialVersions, thirdPartyVersions)
        : thirdPartyVersions;

    await cacheWrite.write(() => cache.set(salableAdamId, versions));
    return versions;
  }

  /** 获取第三方版本；tvOS 或查询失败时返回空列表。 */
  static async #getThirdPartyVersions(
    salableAdamId: string,
    platform: Platform
  ): Promise<AppVersionTuple[]> {
    // tvOS 没有第三方版本来源。
    if (platform === PLATFORM.TV) return [];

    try {
      return await VersionService.concurrentGetVersionList(salableAdamId);
    } catch (reason: unknown) {
      const { errors = [], error } = reason as {
        errors?: unknown[];
        error?: unknown;
      };
      console.log(...errors, error);
      return [];
    }
  }

  /** 用当前保存的 CK 查 DAAP；按设备和账号复用请求，重放失败直接抛出。 */
  static async queryPurchasedApps(account: StoreAccount, signal?: AbortController["signal"]) {
    const guid = getMac();
    if (!guid.trim()) throw new TypeError(tr("guid 不能为空"));
    const useCache = AppConfig.experimental.sapSignCache;
    const useRequestCache = useCache && !!account.Cookie;
    const cached = useRequestCache ? getPurchaseHistoryRequest(guid, account.account) : null;
    if (cached) return replayDaapPurchaseHistory(account, guid, cached, signal);

    const signer = SapSignerSession.initialize(guid, { useCache });
    try {
      const { apps, items } = await queryDaapPurchaseHistory(account, guid, signer, signal);
      if (useRequestCache) setPurchaseHistoryRequest(guid, account.account, items);
      return apps;
    } finally {
      await signer.close();
    }
  }

  /** 用本轮刷新的会话读指定年份和页码；每个读器独立保留重定向与 Cookie。 */
  static createCommercePurchaseReader(
    account: StoreAccount,
    cookie: string,
    signal: AbortController["signal"],
    revision: number,
  ) {
    return createCommercePageReader(cookie, {
      "X-Apple-Store-Front": account.storefrontId,
      "X-Dsid": account.dsPersonId ?? "",
      ...(account.passwordToken ? { "X-Token": account.passwordToken } : {}),
    }, signal, () => AuthService.assertActiveAccount(account.account, revision));
  }

  /** 向 Apple 提交免费应用购买请求；STDQ 与 GAME 共用本次取得的 CK。 */
  static async purchaseApp(
    salableAdamId: number | string,
    signal?: AbortController["signal"],
    account?: string,
    revision = storeAccountRevision(),
  ): Promise<number | string> {
    signal?.throwIfAborted();
    AuthService.assertActiveAccount(account, revision);
    const current = await AuthService.refreshCookie(account, signal);
    const cookie = current.Cookie;
    if (!cookie) throw new PurchaseError(tr("商店会话不可用，请重新登录"));
    const guid = getMac();
    const submit = async (pricingParameters: "STDQ" | "GAME") => {
      signal?.throwIfAborted();
      AuthService.assertActiveAccount(current.account, revision);
      const response = await request(
        "https://buy.itunes.apple.com/WebObjects/MZFinance.woa/wa/buyProduct",
        {
          method: "POST",
          body: String(plist.build({
            appExtVrsId: "0",
            buyWithoutAuthorization: "true",
            guid,
            hasAskedToFulfillPreorder: "true",
            hasDoneAgeCheck: "true",
            price: "0",
            pricingParameters,
            productType: "C",
            salableAdamId,
          })),
          signal,
          headers: {
            ...APPLE_COMMON_HEADERS,
            Cookie: cookie,
            "X-Token": String(current.passwordToken ?? ""),
            "X-Dsid": String(current.dsPersonId ?? ""),
            "iCloud-DSID": String(current.dsPersonId ?? ""),
            "X-Apple-Store-Front": storefrontCode(current.storefrontId),
          },
        },
      );
      return plist.parse(await response.text()) as ApplePurchaseResponse | null;
    };
    const first = await submit("STDQ");
    const purchaseResult = first?.failureType === APPLE_FAILURE_CODES.DOWNLOAD_TEMPORARILY_UNAVAILABLE
      ? await submit("GAME") : first;
    const { failureType, jingleDocType, customerMessage, status = 0 } = purchaseResult ?? {};

    const errorMessage = getAppleFailureMessage(failureType);
    if (errorMessage) throw new PurchaseError(errorMessage, failureType);
    if (jingleDocType === "purchaseSuccess" && status === 0) return salableAdamId;

    const message = typeof customerMessage === "string" ? customerMessage.trim() : "";
    throw new PurchaseError(message || tr("❌Apple 未确认购买成功"));
  }
}
