/** 登记项目使用的 SQLite 数据库逻辑名和文件名。 */
export const AppDatabaseFiles = {
  apps: "ipa_apps.db",
  icons: "app_icon_assets.db",
} as const;

export const AppGroupFiles = {
  searchHistory: "searchHistory.json",
} as const;

export type AppDatabaseName = keyof typeof AppDatabaseFiles;

export type StorageResourceKey = `storage_${string}`;
export type DatabaseResourceKey = `db_${AppDatabaseName}_${string}`;
export type KeychainResourceKey = `keychain_${string}`;
export type AppResourceKey =
  | StorageResourceKey
  | DatabaseResourceKey
  | KeychainResourceKey;

const defineDatabaseResource = <
  Database extends AppDatabaseName,
  Key extends `db_${Database}_${string}`,
>(
  database: Database,
  key: Key
) => ({ database, key });

/** 数据库资源注册表；数据库逻辑名必须与表名前缀一致。 */
export const AppDatabaseResources = {
  appDatabase: defineDatabaseResource("apps", "db_apps_downloads"),
  appCardCache: defineDatabaseResource("apps", "db_apps_card_cache"),
  purchasedDaapCache: defineDatabaseResource("apps", "db_apps_purchased_daap_cache"),
  purchasedCommerceCache: defineDatabaseResource("apps", "db_apps_purchased_commerce_cache"),
  testFlightCatalog: defineDatabaseResource("apps", "db_apps_testflight_catalog"),
  downloadMaterials: defineDatabaseResource("apps", "db_apps_download_materials"),
  appVersionHistory: defineDatabaseResource("apps", "db_apps_version_cache"),
  tvVersionHistory: defineDatabaseResource(
    "apps",
    "db_apps_tv_version_history_cache"
  ),
  appIconAssets: defineDatabaseResource("icons", "db_icons_assets"),
} as const;

export type AppDatabaseResourceName = keyof typeof AppDatabaseResources;
export type RegisteredDatabaseResourceKey =
  (typeof AppDatabaseResources)[AppDatabaseResourceName]["key"];

type DatabaseResourceOwnerMap = {
  [Name in AppDatabaseResourceName as (typeof AppDatabaseResources)[Name]["key"]]: (typeof AppDatabaseResources)[Name]["database"];
};

/** 按完整表名读取数据库归属，不依赖运行时字符串拆分。 */
export const DatabaseResourceOwners = {
  [AppDatabaseResources.appDatabase.key]:
    AppDatabaseResources.appDatabase.database,
  [AppDatabaseResources.appCardCache.key]:
    AppDatabaseResources.appCardCache.database,
  [AppDatabaseResources.purchasedDaapCache.key]:
    AppDatabaseResources.purchasedDaapCache.database,
  [AppDatabaseResources.purchasedCommerceCache.key]:
    AppDatabaseResources.purchasedCommerceCache.database,
  [AppDatabaseResources.testFlightCatalog.key]:
    AppDatabaseResources.testFlightCatalog.database,
  [AppDatabaseResources.downloadMaterials.key]:
    AppDatabaseResources.downloadMaterials.database,
  [AppDatabaseResources.appVersionHistory.key]:
    AppDatabaseResources.appVersionHistory.database,
  [AppDatabaseResources.tvVersionHistory.key]:
    AppDatabaseResources.tvVersionHistory.database,
  [AppDatabaseResources.appIconAssets.key]:
    AppDatabaseResources.appIconAssets.database,
} as const satisfies DatabaseResourceOwnerMap;

/** 登记项目使用的业务资源及其完整 key。 */
export const AppResources = {
  /** 下载配置。 */
  downloadConfig: "storage_download_config",
  /** 本机界面语言偏好，不随 iCloud 存档同步。 */
  languagePreference: "storage_language_preference",
  /** 下载任务，保存 URL、任务身份及展示信息；解密／授权材料另存 SQLite。 */
  downloadTasks: "storage_download_tasks",
  /** IPA 媒体信息。 */
  ipaMediaInfo: "storage_ipa_media_info",
  appleStoreAccounts: "storage_apple_store_accounts",
  /** TestFlight 登录会话。 */
  testFlightLogin: "storage_testflight_sessions",
  testFlightDownloadClientId: "storage_testflight_download_client_id",
  testFlightEnvironment: "storage_testflight_environment",
  /** 仅存本机的 RSD 配对资料。 */
  rsdPairing: "keychain_rsd_pairing",
  /** 本机最近可用的 RSD 连接目标。 */
  rsdTarget: "storage_rsd_target",
  /** Apple 请求设备标识。 */
  appleStoreMac: "storage_AppleMac",
  appleStoreAmdState: "keychain_apple_store_amd_state",
  /** SAP XML 签名缓存。 */
  sapSignCache: "storage_sap_sign_cache",
  /** Apple 下载初始化 kbsync 缓存。 */
  kbsyncCache: "storage_kbsync_cache",
  /** 按设备和账号保存的 DAAP items 请求缓存。 */
  purchaseHistoryRequestCache: "keychain_purchase_history_request_cache",
  /** iCloud 配置快照，不参与本机重置。 */
  configurationSyncSnapshot: "keychain_configuration_sync_snapshot",
  /** 本机最近一次配置恢复记录，不同步到云端。 */
  configurationSyncRestore: "storage_configuration_sync_restore",
  /** 本地 IPA 扫描缓存。 */
  appDatabase: AppDatabaseResources.appDatabase.key,
  /** App 图标和主色缓存。 */
  appIconAssets: AppDatabaseResources.appIconAssets.key,
  /** App 卡片数据缓存。 */
  appCardCache: AppDatabaseResources.appCardCache.key,
  /** 按账号和地区保存的 DAAP 已购列表。 */
  purchasedDaapCache: AppDatabaseResources.purchasedDaapCache.key,
  /** 按账号、地区和年份保存的 Commerce 已购列表。 */
  purchasedCommerceCache: AppDatabaseResources.purchasedCommerceCache.key,
  testFlightCatalog: AppDatabaseResources.testFlightCatalog.key,
  /** 商店和 TestFlight 的下载授权材料。 */
  downloadMaterials: AppDatabaseResources.downloadMaterials.key,
  /** App 历史版本缓存。 */
  appVersionHistory: AppDatabaseResources.appVersionHistory.key,
  /** tvOS 历史版本缓存。 */
  tvVersionHistory: AppDatabaseResources.tvVersionHistory.key,
} as const satisfies Record<string, AppResourceKey>;

export type AppResourceName = keyof typeof AppResources;
export type RegisteredResourceKey = (typeof AppResources)[AppResourceName];

/** 设置页缓存清理白名单，按展示顺序复用已登记的表资源。 */
export const CacheCleanupGroups = [
  { id: "icons", resources: ["appIconAssets"] },
  { id: "purchased", resources: ["purchasedDaapCache", "purchasedCommerceCache"] },
  { id: "versions", resources: ["appVersionHistory", "tvVersionHistory"] },
  { id: "appCards", resources: ["appCardCache"] },
] as const satisfies readonly { id: string; resources: readonly AppDatabaseResourceName[] }[];

export type CacheCleanupGroup = (typeof CacheCleanupGroups)[number];
export type CacheCleanupKind = CacheCleanupGroup["id"];

/** 声明完整重置允许清理的业务资源，不包含版本历史和 App 卡片缓存。 */
export const ResettableResources = [
  /** 下载配置。 */
  "downloadConfig",
  /** 本机最近一次配置恢复记录。 */
  "configurationSyncRestore",
  /** 下载任务及其中保存的 URL。 */
  "downloadTasks",
  /** IPA 媒体信息。 */
  "ipaMediaInfo",
  "appleStoreAccounts",
  /** TestFlight 登录会话。 */
  "testFlightLogin",
  /** TestFlight 下载客户端 ID。 */
  "testFlightDownloadClientId",
  /** 本机 TestFlight 设备环境，不随 iCloud 存档同步。 */
  "testFlightEnvironment",
  /** 本机 RSD 配对资料。 */
  "rsdPairing",
  /** 本机 RSD 连接目标缓存。 */
  "rsdTarget",
  /** TestFlight 账号目录缓存。 */
  "testFlightCatalog",
  "downloadMaterials",
  /** Apple 请求设备标识。 */
  "appleStoreMac",
  "appleStoreAmdState",
  /** App 图标和主色缓存。 */
  "appIconAssets",
  /** SAP XML 签名缓存。 */
  "sapSignCache",
  /** Apple 下载初始化 kbsync 缓存。 */
  "kbsyncCache",
  "purchaseHistoryRequestCache",
  /** 本机 DAAP 已购列表缓存。 */
  "purchasedDaapCache",
  /** 本机 Commerce 已购列表缓存。 */
  "purchasedCommerceCache",
] as const satisfies readonly AppResourceName[];
