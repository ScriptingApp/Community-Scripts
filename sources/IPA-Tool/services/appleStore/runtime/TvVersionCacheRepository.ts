import { AppResources } from "../../../constants/AppResources"
import { createVersionCacheRepository } from "./versionCacheSupport"
import { tr } from "../../../localization"

export const TvVersionCacheRepository = createVersionCacheRepository({
  tableName: AppResources.tvVersionHistory,
  invalidVersionMessage: () => tr("tvOS 版本缓存格式错误"),
})
