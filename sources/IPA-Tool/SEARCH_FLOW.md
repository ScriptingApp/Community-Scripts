# 搜索与 AppInfo 控制流

本文档记录 IPA-Tool 的搜索、Version ID 守卫、Apple AppInfo 递归处理、版本列表查询和整体架构闭环。

> **先区分两条完全不同的流程：**
>
> ```text
> App ID 搜索
>   → 官方 AppInfo ⇄ Apple 平台接口竞速
>   → 返回 App 搜索结果
>
> 版本列表查询
>   → 官方 AppInfo + 第三方版本接口并行
>   → 合并版本列表并写入版本缓存
> ```
>
> **第三方版本接口只属于版本列表查询，不属于 App ID 搜索。**

## 一、搜索控制流

已登录时启动进入下载页，未登录进入账号页。iOS 26+ 的搜索 Tab 由系统激活，
原生底部输入框绑定在搜索页自己的 `NavigationStack`，不影响其他 Tab 的搜索。
账号切换和设备／数量／地区固定在搜索页头部；未提交时，下方用可换行的标签显示最近搜索。
最近搜索在首帧读取本地最新的 20 条记录，记录较多时可以纵向滚动。每次提交使用独立取消信号，并为结果卡片保留提交时的商店地区和平台。
提交和历史回放共用现有搜索 Hook。结果使用原生 `List + ForEach` 和原生左滑。
列表子树只订阅卡片增删。前七张骨架间隔 80 ms 逐张入场，其余一次追加；骨架的扫光由原生动画驱动，卡片显示结果后卸载。
回包后按稳定的卡片键在原位显示内容；图标、图标取色和下载进度仍由卡片内的对应组件独立更新。
清空输入时结果淡出并返回历史，
退出搜索模式由系统返回此前的 Tab。旧系统继续使用搜索页内的原生搜索框。
Mac 上切出搜索 Tab 时只卸载页面内容，搜索词、筛选、历史和结果仍由页面状态持有。
这样可避免隐藏的搜索界面拖住账号卡片的动画完成回调；返回搜索时重新挂载原生搜索框和结果列表。

```text
apiSearch(query, options)
│
└─ 使用本次搜索的取消信号
    └─ App ID 竞速时，外部取消会同时终止官方与平台两条请求

query.type
│
├─ keyword
│   └─ searchKeyword
│       └─ Apple Search 接口
│           ├─ 返回结果
│           │   └─ 映射当次响应为 AppSearchSuccess[]
│           │
│           └─ 请求错误
│               └─ 进入统一错误出口
│
├─ appId + versionId
│   └─ searchAppInfo
│       └─ apiGetAppInfo
│           └─ ID 守卫
│               └─ appCacheInfo
│                   ├─ 登录校验
│                   ├─ AppInfo 缓存命中 → 返回缓存
│                   └─ 缓存未命中 → 官方 AppInfo 请求
│
│       └─ 映射为搜索结果；官方失败直接报错
│
└─ appId
    └─ raceWithAbort
        │
        ├─ 官方接口
        │   └─ searchAppInfo
        │       └─ apiGetAppInfo
        │           ├─ tvOS：现查平台最新 Version ID
        │           └─ 官方 AppInfo 实时请求
        │
        └─ Apple 平台接口
            └─ StoreService.getPlatformApp
                └─ 实时请求平台接口

两条竞速请求都经过非空校验
│
├─ 首个返回非空结果
│   └─ raceWithAbort
│       ├─ 返回胜出结果
│       └─ 同步 abort 未完成的另一条请求
│
├─ 两条都返回空结果
│   └─ 各自 ensureAppIdResult 抛错
│       └─ 汇总两个来源的错误信息
│
├─ 普通请求错误
│   └─ 统一错误出口
│
└─ 主动取消
    └─ 转换为 AbortError
```

### 搜索结果与共享资料缓存的边界

纯 App ID 搜索不从共享卡片缓存返回结果，官方与平台两条分支也不复用内存中的最新版本；tvOS 官方分支保留独立的实时 Version ID 守卫。
指定 Version ID 仍走原校验和按账号隔离的 AppInfo 缓存，不跨账号复用下载 URL、SINF 或 metadata。
关键字以及纯 ID 的胜出结果可为已购补充按 App ID 和地区登记的商店资料，原 tvOS 结果不写入该表。
写入不阻塞展示，不保存版本或 Version ID；官方 AppInfo 只在账号店面与搜索地区一致时写入，不保存卡片的展示占位值。
只认响应明确标出的 Mac 类型，不从搜索筛选项推断 Mac、iPad 或 Apple TV。

```text
注意：这里没有 VersionService，也没有第三方版本列表。
VersionService 只在后面的 getVersions 流程中出现。
```

### App ID 搜索与版本列表查询的边界

```text
App ID 搜索（search.ts）
  → 官方 AppInfo ⇄ Apple 平台接口
  → 竞速返回搜索卡片
  → 不调用第三方版本接口

版本列表查询（versions.ts → StoreService.getVersions）
  → 官方 AppInfo + 第三方版本接口
  → 合并版本二元组
  → 写入对应平台版本缓存
```

## 二、ID 守卫控制流

```text
fetchAppInfo
│
└─ guardVersionId(appId, versionId, store)
    │
    ├─ 有指定 Version ID
    │   └─ validateVersionIdPlatform
    │       └─ appCacheInfo(appId, versionId)
    │           ├─ 登录校验失败
    │           │   └─ 错误直接传播
    │           │
    │           ├─ AppInfo 缓存命中
    │           │   └─ 读取 softwarePlatform
    │           │
    │           └─ 官方请求成功
    │               └─ 读取 softwarePlatform
    │
    │       softwarePlatform 与当前目标平台比较
    │       │
    │       ├─ 平台一致
    │       │   └─ 返回指定 Version ID
    │       │
    │       ├─ 平台不一致
    │       │   └─ ❌指定版本 ID xxx 不属于当前 iOS / tvOS 平台
    │       │
    │       └─ 官方请求失败
    │           └─ 原始错误直接传播
    │
    └─ 没有指定 Version ID
        │
        ├─ 当前平台是 iOS
        │   └─ 直接返回 undefined
        │       └─ 不查询平台版本 ID，不校验平台
        │           └─ 交给官方 AppInfo 接口处理当前 / 下架 App
        │
        └─ 当前平台是 tvOS
            └─ getPlatformVersionIdSafely
                └─ 目标平台接口查询最新版本信息
                    │
                    ├─ 获取到 Version ID
                    │   └─ 返回 tvOS 平台 Version ID
                    │       └─ 继续请求官方 AppInfo
                    │
                    ├─ 平台接口请求失败
                    │   ├─ 请求已被取消 → 原始取消错误传播
                    │   └─ 普通错误 → 按没有获取到 Version ID 处理
                    │
                    └─ 没有获取到 Version ID
                        └─ ❌未能获取 App ID xxx 的 tvOS 版本信息，
                           如果是下架 App 请指定版本 ID 搜索
```

### ID 守卫的统一出口

```text
最终 Version ID
│
└─ appCacheInfo
    ├─ 登录校验
    ├─ 读取当前登录账号
    ├─ 非实时搜索用 account + App ID + Version ID 作为内存缓存键
    └─ StoreService.getAppInfo
```

因此：

```text
指定 Version ID：先校验实际平台，再获取 AppInfo
iOS 无 Version ID：直接请求官方 AppInfo，不查询平台版本 ID、不校验平台
tvOS 无 Version ID：从目标平台获取最新 Version ID；缺失时报错
所有官方 AppInfo：最终都经过 appCacheInfo
```

普通 App ID 搜索仍会由官方 AppInfo 与 Apple 平台接口竞速。这里省去的是
iOS 官方分支中获取版本 ID 的前置查询，竞速中的平台分支仍保留。

## 三、底层 AppInfo 递归控制流

```text
StoreService.getAppInfo(params)
│
├─ AuthService.login
│   └─ 获取 Cookie / DSID / Store Front
│
├─ 构造 plist body 和 Apple 请求头
│
├─ 首次请求 ent/download
│   │
│   ├─ 非 302
│   │   │   └─ 读取响应内容
│   │   │
│   │   └─ 302
│   │       ├─ 捕获重定向地址
│   │       ├─ 地址为空
│   │       │   └─ ❌下载信息重定向地址为空
│   │       │
│   │       └─ 地址有效
│   │           └─ 显式请求重定向地址
│   │
│   └─ #processAppInfoData
│       │
│       ├─ data 为空
│       │   └─ ❌应用信息为空
│       │
│       ├─ CK 过期
│       │   └─ AuthService.refreshCookie
│       │       └─ 递归回到 getAppInfo(params)
│       │           └─ 新会话重新请求
│       │
│       ├─ 未找到许可（9610）
│       │   └─ purchaseApp(salableAdamId)
│       │       ├─ 取一次临时 CK；STDQ 遇 2059 时用同一 CK 改为 GAME 重试一次
│       │       ├─ 确认购买成功 → 重查；仍返回 9610 时直接报错，不重复购买
│       │       └─ 购买失败或没有成功标记 → 抛出 PurchaseError，不重查
│       │
│       ├─ 其他 Apple 业务错误
│       │   └─ 直接抛出 AppInfoError
│       │
│       ├─ 主接口没有 songList
│       │   └─ rootUrl 不是兜底地址
│       │       └─ 递归 getAppInfo({ ...params, rootUrl: fallbackUrl })
│       │           └─ 切换 backgroundUpdateProduct 重新请求
│       │
│       ├─ 兜底接口仍没有 songList
│       │   └─ ❌这个版本 ID 的应用信息为空
│       │
│       └─ songList 有数据
│           └─ formatAppInfo
│               └─ 返回 AppInfo
```

### AppInfo 递归闭环与出口

```text
                         ┌──────────────────────┐
                          StoreService.getAppInfo
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │ 请求并解析 Apple 数据   │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │ #processAppInfoData  │
                         └──────┬───┬───┬───────┘
                                │   │   │
               CK 过期 ──────────┘   │   └──── 未找到许可
              刷新 Cookie → 递归   │        购买应用 → 递归
                                    │
                 主接口无数据 ─────┘
                 切换兜底接口 → 递归

递归的三条恢复路径：

1. CK 失效
   refreshCookie → getAppInfo(params)

2. 未找到许可
   purchaseApp 成功 → getAppInfo(params)
   purchaseApp 失败 → 业务错误向外传播；无错误码时使用 Apple 的提示

3. 主接口没有版本数据
   fallbackUrl → getAppInfo({ ...params, rootUrl: fallbackUrl })

最终出口：

├─ 成功
│   └─ formatAppInfo → 返回 AppInfo
│
└─ 失败
    ├─ 空响应
    ├─ 重定向地址为空
    ├─ Apple 业务错误
    ├─ 兜底接口仍无数据
    └─ 请求 / 登录 / 刷新 / 购买错误直接传播
```

## 四、版本列表控制流

```text
apiGetAppVersionList
│
└─ StoreService.getVersions
    │
    ├─ 读取版本缓存
    │   ├─ 当天缓存有数据 → 直接返回缓存
    │   └─ 没有缓存 / 缓存过期 → 继续查询
    │
    ├─ 并发获取
    │   ├─ getAppInfo 回调
    │   │   └─ 回到 API 层
    │   │       └─ ID 守卫 / 登录校验 / AppInfo 缓存
    │   │
    │   └─ 第三方版本包装函数
    │       ├─ tvOS → 返回 []
    │       ├─ 三方请求成功 → 返回三方版本
    │       └─ 三方请求失败 → 记录错误并返回 []
    │
    ├─ 官方 AppInfo → officialVersions
    │
    ├─ 官方 / 三方版本合并
    │   ├─ 官方列表更多或相等
    │   │   └─ 官方为主，三方补全版本号
    │   └─ 三方列表更多
    │       └─ 使用三方列表
    │
    ├─ 写入对应平台缓存表
    └─ 返回最终版本列表
```

关键点：

```text
平台差异只存在于第三方版本包装函数。
tvOS 返回 []，三方错误也返回 []。
后面的版本合并流程不再判断平台。
```

## 五、整体架构闭环控制流

```text
用户操作
│
▼
前端层
pages / components / hooks
│
│ 调用公共业务接口
▼
API 服务层
services/api
│
├─ apiSearch
│   ├─ 关键词搜索
│   ├─ App ID 搜索
│   └─ 指定 Version ID 搜索
│
├─ apiGetAppInfo
│   ├─ ID 守卫
│   ├─ 登录校验
│   └─ AppInfo 内存缓存
│
└─ apiGetAppVersionList
    └─ StoreService.getVersions
        ├─ 版本列表 SQLite 缓存
        ├─ 官方 AppInfo 回调
        └─ 第三方版本包装
│
▼
Apple Store 领域层
services/appleStore/domains
│
├─ AuthService
│   └─ 登录 / Cookie / 会话
│
├─ StoreService
│   └─ 官方 AppInfo / Apple Search / Lookup / 购买
│
├─ VersionService
│   └─ 第三方版本列表
│
└─ ThirdPartyService
    └─ 第三方公共能力
│
▼
内部实现层
services/appleStore/runtime
│
├─ request
├─ raceWithAbort
├─ AppInfo 格式化
├─ Apple Header
├─ 错误映射
└─ SQLite Repository
│
├───────────────┬────────────────┐
▼               ▼                ▼
Apple 官方接口   Apple 平台接口    第三方版本接口
│               │                │
└───────────────┴────────────────┘
                │
                ▼
        统一结果 / 错误 / 取消
                │
                ▼
              API 层
                │
                ▼
              前端层
```

## 六、不可绕过的业务边界

```text
官方 AppInfo
  → 必须经过 appCacheInfo

指定 Version ID
  → 必须经过 guardVersionId

指定 Version ID 的平台归属
  → 必须通过官方 AppInfo 的 softwarePlatform 判断

App ID 双来源搜索
  → 必须通过 raceWithAbort

App ID 搜索成功条件
  → 结果必须非空

取消
  → 主动取消必须转换为 AbortError
  → 竞速胜出后必须同步取消未完成请求

版本列表
  → 使用独立 SQLite 缓存
  → tvOS 的第三方来源统一归一化为 []

StoreService
  → 可以接受 API 层传入的 getAppInfo 回调
  → 不反向依赖 API 层
```
