export type AppLookupKind = "software" | "mac-software" | "unknown";

export const isAppLookupKind = (value: unknown): value is AppLookupKind =>
  value === "software" || value === "mac-software" || value === "unknown";

export const normalizeStoreAppKind = (value: unknown) => {
  if (value === "software" || value === "iosSoftware") return "software";
  if (value === "mac-software") return "mac-software";
  return undefined;
};

// 应用项搜索成功响应接口
export interface AppSearchSuccess {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  version: string;
  size?: number;
  price?: string;
  averageUserRating?: number;
  userRatingCount?: number;
  minimumOsVersion: string;
  currency: string;
  externalVersionId?: string;
  lookupKind?: AppLookupKind;
}

export type AppCardDetails = Pick<AppSearchSuccess, "id"> & Partial<Pick<AppSearchSuccess,
  "name" | "icon" | "category" | "size" | "price" | "averageUserRating" | "userRatingCount" | "lookupKind"
>>;

export interface AppSearchError {
  error: unknown;
}

export type AppSearchResponse = AppSearchSuccess | AppSearchError;

export const isAppSearchSuccess = (
  app: AppSearchResponse
): app is AppSearchSuccess => "id" in app;

export const TV_SEARCH_ENTITY = "software,tvSoftware";
export type SearchEntity =
  | "software"
  | "iPadSoftware"
  | "macSoftware"
  | typeof TV_SEARCH_ENTITY;

export interface SearchAppParams {
  term: string;
  country: string;
  entity: SearchEntity;
  limit: number;
}

export type AppVersionTuple = [
  externalVersionId: string,
  bundleVersion: string,
];

export type AppVersionItem = AppVersionTuple[];

export interface AppInfo {
  name: string;
  appId: string;
  url: string;
  sinf: Data;
  bundleId: string;
  displayVersion: string;
  buildVersion: string;
  externalVersionId: string;
  externalVersionIdList: string[];
  softwarePlatform?: "ios";
  lookupKind?: AppLookupKind;
  storefrontId: string;
  fileSize: number;
  metadata: string;
  icon: string;
  currency: string;
  minimumOsVersion: string;
}

export interface ITunesSearchResultItem {
  trackId: number;
  kind?: string;
  trackName: string;
  trackCensoredName?: string;
  artworkUrl60: string;
  artworkUrl100?: string;
  artworkUrl512?: string;
  genres?: string[];
  primaryGenreName?: string;
  version?: string;
  fileSizeBytes?: number | string;
  averageUserRating?: number;
  userRatingCount?: number;
  minimumOsVersion?: string;
  price?: number;
  formattedPrice?: string;
  description?: string;
  currency?: string;
}

