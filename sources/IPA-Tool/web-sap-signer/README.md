# Apple Auth 计算运行时

这里保留现有业务入口，只替换底层计算，不接管登录、购买或下载流程。

## 分工

- `index.tsx`：保留 `SapSignerSession.initialize/sign/close` 和默认 `signSap`；SAP 证书及握手请求由宿主发起，宿主解析 XML 或二进制 plist，WASM 只计算字节数据。
- `amd.ts`：保留 Store AMD 调用接口，按序组织计算。设备验证的 HTTP 交换由宿主执行。
- `kbsync.ts`：保留 `generateKBSync(guid, dsid, options)` 和现有 GUID、uint64 DSID 校验。
- `runtime.ts`：按需创建一个不可见 WebView，SAP、Store AMD 和 kbSync 共用一份 WASM，脚本退出时关闭。
- `runtime/apple-auth-bridge.mjs`：负责字节转换及库调用。
- `sapSignCache.ts`、`kbsyncCache.ts`：沿用原缓存键和开关，命中不创建 WebView。

本地 HTTP 服务仅提供 JS/WASM 静态文件，绑定 IPv4 回环和系统分配的端口。计算失败返回调用方，运行时超时关闭共享实例，后续操作可重新创建。

## 会话与数据

各 SAP 会话使用独立的原生上下文；关闭一个会话不影响其他会话或 AMD、kbSync。原始请求 body 的字节转换为 Base64 后交给 WASM，发送给 Apple 的请求体不重写。

AMD 保持原调用签名、钥匙串键、`AmdState` 版本 1 和配置存档版本 3。业务和存档仍将 `filesystem` 的计算资料作为原样读写的数据，不解释引擎内部字段。

新引擎在 `filesystem` 中保存自己的计算资料。现存资料无法使用时直接报错，不转换、删除、降级或自动重新验证；没有资料时仍走原首次登录流程。

## 构建

构建源在工作区 `IPA-Tool/wasm/apple-auth/`，不随正式脚本分发。依赖固定为：

- apple-auth `v0.1.6`：`e8d4002c6eb51944d5aa05b0f45d035205939e0b`
- Mbed TLS `3.6.8`：`82e69999f91126589a28b70dd75b69fbcabe2711`
- 本轮构建工具：Emscripten `6.0.8`

在工作区根目录执行：

```sh
bash IPA-Tool/wasm/apple-auth/build.sh
```

可用 `APPLE_AUTH_SOURCE`、`MBEDTLS_SOURCE` 指定已有的固定版本源码。构建只链接上游计算核心，不修改其算法；不链接上游 HTTP、完整账号客户端或下载模块。资源大小和 SHA-256 记录在 `runtime/manifest.json`。第三方许可随脚本保留。

## 自动化与真机边界

```sh
npx --no-install tsc -p IPA-Tool/tsconfig.json --noEmit
node --test IPA-Tool/tests/*.test.cjs
```

自动化覆盖新 WASM 的 kbSync 与 AMD 输入校验、共享运行时生命周期、SAP 会话隔离及两种 plist 响应的原始字节、AMD 写回及失败与取消、缓存命中、配置备份及既有商店/TF 编排。

正式版真机仍需验证：商店与 TF 登录、首次 AMD 验证、两边获取下载响应，以及 DAAP/Commerce 刷新。真机验收由用户执行；离线通过不等于真机通过。
