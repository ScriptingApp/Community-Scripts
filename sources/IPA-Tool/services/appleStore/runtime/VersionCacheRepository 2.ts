import { AppResources } from "../../../constants/AppResources"
import { createVersionCacheRepository } from "./versionCacheSupport"
import { tr } from "../../../localization"

export const VersionCacheRepository = createVersionCacheRepository({
  tableName: AppResources.appVersionHistory,
  invalidVersionMessage: () => tr("版本缓存格式错误"),
  includeClear: true,
})
