import type { Store } from "../../constants/Platform"
import { StoreService, VersionService } from "../appleStore"
import { apiGetAppInfo } from "./appInfo"

type VersionSource = "Timbrd" | "Bilin"

export const apiGetAppVersionList = (
  appId: string,
  store: Store,
  startVersionId?: string,
) => StoreService.getVersions({
  salableAdamId: appId,
  getAppInfo: () => apiGetAppInfo(appId, startVersionId, undefined, store)
    .then(result => result.appInfo),
  store,
})

export const apiGetAppVersions3rd = (appId: string, select?: VersionSource) =>
  select
    ? VersionService.getAppVersionList(appId, select)
    : VersionService.concurrentGetVersionList(appId).catch(({ errors = [], error }) => {
        throw errors.length ? new Error(errors.map((item: Error) => item.message).join("\n")) : error
      })
