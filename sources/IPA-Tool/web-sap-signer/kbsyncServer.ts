import { AppConfig } from "../constants/AppConfig"
import { Path, Script } from "scripting"
import { tr } from "../localization"

/** kbsync 只使用本地资源，不注册 SAP 网络代理。 */
export const startKBSyncServer = () => {
  const server = new HttpServer()
  const port = AppConfig.server.port + 2
  server.listenAddressIPv4 = "127.0.0.1"
  server.registerFilesFromDirectory(
    "/:file",
    Path.join(Script.directory, "web-sap-signer", "runtime"),
  )

  const error = server.start({ port, forceIPv4: true })
  if (error) {
    server.stop()
    throw new Error(tr("启动下载初始化资源服务器失败: {0}", error))
  }

  return {
    url: `http://127.0.0.1:${port}/index.html`,
    stop: () => server.stop(),
  }
}
