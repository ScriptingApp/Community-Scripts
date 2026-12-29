import type { AppInfo } from "../../../types/appStore"
import { tr } from "../../../localization"
import { readStoreAuthorization, type StoreAuthorization } from "../../downloadMaterials"

export type StoreStreamSource = StoreAuthorization & {
  url: string
  totalSize: number
  buildNumber: string
}

export const storeStreamSource = (appInfo: AppInfo, id: string, version?: string): StoreStreamSource => {
  const buildNumber = String(appInfo.buildVersion ?? "").trim()
  const totalSize = Number(appInfo.fileSize)
  if (appInfo.softwarePlatform !== "ios" || appInfo.appId !== id ||
      !appInfo.bundleId || !appInfo.displayVersion || !buildNumber || !appInfo.externalVersionId ||
      (version && appInfo.externalVersionId !== version))
    throw new Error(tr("直装包与目标构建不匹配"))
  if (!appInfo.url?.startsWith("https://") || !Number.isSafeInteger(totalSize) || totalSize < 22 || totalSize >= 0xffffffff)
    throw new Error(tr("直装包格式无效或不受支持"))
  return { url: appInfo.url, buildNumber, totalSize, ...readStoreAuthorization(appInfo.sinf, appInfo.metadata) }
}
