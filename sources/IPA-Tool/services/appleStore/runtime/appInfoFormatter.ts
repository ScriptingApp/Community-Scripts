import { plist } from "../../../utils/plist"
import { normalizeStoreAppKind, type AppInfo } from "../../../types/appStore"
import type { AppleAppInfoResponseWithData } from "../types"
import { formatAppIconUrl } from "./artwork"
const normalizeSinf = (sinf: unknown): unknown => {
  if (typeof sinf !== "string") return sinf
  return Data.fromBase64String(sinf.replace(/\s/g, "")) ?? sinf
}

export const formatAppInfo = (appInfo: AppleAppInfoResponseWithData, appleId: string, storefrontId: string): AppInfo => {

  const { metrics: { currency } } = appInfo
  const {
    songId: appId,
    URL: url,
    "artwork-urls": { default: { url: rawIcon } },
    sinfs: [{ sinf }],
    "asset-info": { "file-size": fileSize },
    metadata,
  } = appInfo.songList[0]

  const {
    bundleDisplayName: name,
    softwareVersionBundleId: bundleId,
    bundleShortVersionString: displayVersion,
    bundleVersion: buildVersion,
    softwareVersionExternalIdentifier: externalVersionId,
    softwareVersionExternalIdentifiers: externalVersionIdList = [],
    "software-platform": softwarePlatform,
    rating: { label: minimumOsVersion },
  } = metadata

  return {
    name,
    appId: String(appId),
    url,
    icon: formatAppIconUrl(rawIcon),
    sinf: normalizeSinf(sinf),
    bundleId,
    displayVersion,
    buildVersion,
    externalVersionId: String(externalVersionId),
    externalVersionIdList: externalVersionIdList.map(String),
    softwarePlatform,
    lookupKind: normalizeStoreAppKind(metadata.kind),
    storefrontId,
    fileSize,
    metadata: plist.build({ ...metadata, appleId }),
    minimumOsVersion: String(minimumOsVersion).replace("+", ""),
    currency,
  } as AppInfo
}
