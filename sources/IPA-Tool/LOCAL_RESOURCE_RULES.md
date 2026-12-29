# 本地资源与清理规则

本文档记录项目本地资源的统一约束，新增或修改本地持久化资源时必须遵守。

## 1. 唯一登记位置

所有本地资源的业务名称和完整 Key 只登记在：

```text
constants/AppResources.ts
```

调用处不得直接写资源字符串。普通资源必须从 `AppResources` 读取，数据库文件必须从 `AppDatabaseFiles` 读取，数据库表必须通过 `AppDatabaseResources` 注册。

保留在 App Group 的普通数据文件由 `AppGroupFiles` 登记。搜索历史只读取 `ipa-tool` 子目录中的登记文件和当前的 `[查询词, 次数]` 数组格式，不列入完整重置的白名单。旧路径的文件不读取、不搬移也不删除；当前路径的文件格式无效时，从空记录开始，下次搜索时写入当前格式。

iCloud 配置存档也在 `AppResources` 登记，但不参与 `ResettableResources`。`services/configurationSync.ts` 的白名单只引用现有资源名；云端快照使用可同步的 Keychain 项，恢复时写回各原有本地位置。本机最近一次恢复记录不随存档同步，只随本机完整重置清除。清除云端存档不会调用本机重置。

商店搜索与已购共享 `appCardCache`，按 App ID 和地区只存卡片用到的名称、图标 URL、分类、价格、大小、评分和规范化的 `lookupKind`。只补缺，不保存或读取 `version`、`externalVersionId`。旧行按未命中处理，不迁移。TestFlight 和下载页不使用该表，只复用公共图标缓存。

已购 DAAP 与 Commerce 缓存分别登记为 `purchasedDaapCache` 和 `purchasedCommerceCache`，共用本机 `ipa_apps.db`。DAAP 每个账号和地区一行，Commerce 每个账号、地区和年份一行；保存购买日期、显示版本和精简卡片资料，不保存用于下载的 Version ID。空列表也保存；中断时保留已写入年份，不写入部分年份或订单标记。删除单个账号清除其两路缓存，完整重置清空两表；不纳入 iCloud 存档。

DAAP 签名请求另存本机 Keychain 的 `purchaseHistoryRequestCache`。只存 `byDeviceAccount` 格式，键为规范化 GUID 和账号的 MD5，内容是 `items` 的 URL、请求体、签名和修订号，不含 CK。首次访问旧格式时直接清除，不迁移，不触及 SQLite 已购清单或 SAP 签名缓存。

## 2. 资源 Key 规则

资源 value 必须使用受类型约束的完整 Key：

```ts
export type StorageResourceKey = `storage_${string}`
export type AppDatabaseName = keyof typeof AppDatabaseFiles
export type DatabaseResourceKey = `db_${AppDatabaseName}_${string}`
export type KeychainResourceKey = `keychain_${string}`
export type AppResourceKey =
  | StorageResourceKey
  | DatabaseResourceKey
  | KeychainResourceKey
```

约定：

```text
storage_xxx → Storage 的实际 key
db_库名_xxx → SQLite 的实际表名
keychain_xxx → Keychain 的实际 key
```

Key 是完整值，不得在调用时截掉前缀，也不得重新拼接新的 Key。

业务属性名使用英文；中文业务含义写在属性或清理数组项上方的注释中。

示例：

```ts
const defineDatabaseResource = <
  Database extends AppDatabaseName,
  Key extends `db_${Database}_${string}`,
>(database: Database, key: Key) => ({ database, key })

export const AppDatabaseResources = {
  appCardCache: defineDatabaseResource("apps", "db_apps_card_cache"),
  appIconAssets: defineDatabaseResource("icons", "db_icons_assets"),
} as const
```

`defineDatabaseResource` 必须同时接收数据库逻辑名和完整表名。两者前缀不一致时必须产生 TypeScript 编译错误，不得使用类型断言绕过。

## 3. SQLite 文件与表

SQLite 文件通过逻辑名统一登记：

```ts
export const AppDatabaseFiles = {
  apps: "ipa_apps.db",
  icons: "app_icon_assets.db",
} as const
```

数据库按数据职责拆分：结构化 App 业务数据放入 `ipa_apps.db`，可重新生成的图标 BLOB 缓存放入 `app_icon_assets.db`。

每张数据库表必须通过 `AppDatabaseResources` 登记。完整 Key 必须同时包含数据库逻辑名，且完整 Key 就是实际表名：

```text
ipa_apps.db
├── db_apps_downloads
├── db_apps_card_cache
├── db_apps_purchased_daap_cache
├── db_apps_purchased_commerce_cache
├── db_apps_testflight_catalog
├── db_apps_download_materials
├── db_apps_version_cache
└── db_apps_tv_version_history_cache

app_icon_assets.db
└── db_icons_assets
```

`DatabaseResourceOwners` 必须覆盖全部已注册数据库表，并保持逐 Key 精确类型约束。新增表时如果遗漏 owner、表名前缀与数据库不一致，或 owner 指向错误数据库，TypeScript 必须报错。

数据库模块读取 `AppDatabaseFiles` 和 `AppResources`，不得在调用处硬编码文件名或表名。

持久化只使用当前表；格式不匹配的缓存按未命中重建，不迁移旧表。

商店与 TF 下载状态和材料按职责拆分：`downloadTasks` 保存 URL、大小和任务身份；`downloadMaterials` 按业务传入的材料键存取 dpInfo、SINF 和 metadata，与 `db_apps_downloads` 的扫描缓存独立。GUID 只读已注册的 `appleStoreMac`，不逐任务重复保存。材料表进入 `ResettableResources`，完整重置清空数据保留表结构。

## 4. 可清理资源

`AppResources` 登记项目使用的全部本地资源；`ResettableResources` 只登记完整重置允许清理的业务属性。

```ts
export type AppResourceName = keyof typeof AppResources

export const ResettableResources = [
  /** 下载配置。 */
  "downloadConfig",
  /** 下载任务。 */
  "downloadTasks",
  /** Apple 账号、会话和当前账号 ID。 */
  "appleStoreAccounts",
  /** Apple 请求设备标识。 */
  "appleStoreMac",
  /** App 图标和主色缓存。 */
  "appIconAssets",
] as const satisfies readonly AppResourceName[]
```

数组中的业务属性必须存在于 `AppResources`，并为每项写中文注释。通过 `satisfies readonly AppResourceName[]` 由 TypeScript 强制约束；如果写入不存在于 `AppResources` 的属性，编译时直接报错。

资源是否随应用重置清理由是否进入 `ResettableResources` 决定：

```text
登记在 AppResources
→ 项目使用的本地资源

登记在 ResettableResources
→ 完整重置会清理

只登记在 AppResources
→ 完整重置保留
```

当前 `appVersionHistory`、`tvVersionHistory` 和 `appCardCache` 已登记但不在 `ResettableResources`，因此完整重置会保留这些数据。

设置页「缓存清理」单独使用 `CacheCleanupGroups`。每组只能引用已登记的 SQLite 表；卡片展示、统计、单项清理和全部清理共用这份白名单，不新增存储，也不改变完整重置。当前分组：

- **应用图标**：按实际有图片的共享图标行计数，清除图片和主色。本地 IPA 内嵌图标不参与。
- **已购列表**：同时清除 DAAP 与 Commerce；账号和 App ID 分别全局去重，不按地区、来源或年份重复计数。
- **版本缓存**：分别统计 iOS 和 tvOS 已缓存的 App。
- **App 资料缓存**：按 App ID 和地区统计搜索与已购共享的资料表；不清除已购快照或独立图标表。

只在清理卡片出现时查询数量。清理和统计由本地资源工具执行，设置组件不读写表；各组独立报告统计错误，查询失败仍可清理，清理后只重新统计受影响的明细。不清理账号、会话、配对、设置、下载任务及材料、成品包或 iCloud 存档。

## 5. 清理分派

统一清理入口位于：

```text
utils/clearAppResources.ts
```

完整重置从 `ResettableResources` 取得业务属性，独立缓存清理从 `CacheCleanupGroups` 取得。两者都通过 `AppResources` 取得完整 Key，数据库资源通过类型化的 `DatabaseResourceOwners` 读取归属：

```ts
const key = AppResources[name]
const databaseName = DatabaseResourceOwners[key]
```

数据库归属不得通过 `split`、正则或类型断言从 Key 中临时推断。Key 命名用于可读性和类型约束，运行时路由必须使用完整注册映射。

清理行为：

```text
storage → 直接调用 `Storage.remove(key)`
keychain → 直接调用 `Keychain.remove(key)`
db → 根据 `DatabaseResourceOwners[key]` 取得对应数据库连接
```

数据库表先检查是否存在，再使用 `DELETE FROM key` 清空数据，保留表结构和初始化状态。独立清理将同库表放入同一事务，清空图标表后尝试 `VACUUM` 回收 BLOB 空间；整理失败不反转已完成的删除。不得在仍持有数据库连接时直接删除数据库文件。

独立清理先使选中分组的旧写入范围失效，再等已提交的写入结束后删除。写入方在请求前取得范围，清理后只允许新请求写回。已购清理结束时移除旧的内存清单和待写队列；设置页不会自动重拉，回到已购才按原入口加载。

## 6. 重置边界

设置页完整重置是本地业务编排，不属于 `services/api`，也不属于任何领域能力类。公共 API 只暴露真实业务需要的入口，并按调用方需要返回对应业务结果；本地资源清理仍由统一清理入口负责。

当前完整重置：

- 关闭 RSD 会话，保留已下载完成的安装包；
- 清理 `ResettableResources` 中的 Storage、Keychain、图标表、已购列表表、TestFlight 目录表和下载材料表资源；
- 重建默认配置；
- 保留 `db_apps_card_cache` 卡片缓存；
- 保留 `db_apps_version_cache` 与 `db_apps_tv_version_history_cache` 版本历史；
- 保留 iCloud 配置存档；确认文案说明清理和保留的范围，成功后退出当前脚本。

设置页独立清理版本缓存仍走统一清理分派，不在版本领域能力中增加重复的删除入口。
