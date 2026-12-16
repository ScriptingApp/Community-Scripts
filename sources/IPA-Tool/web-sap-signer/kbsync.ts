import type { SapSignerSessionOptions } from "./index"
import kbsyncCache from "./kbsyncCache"
import { startKBSyncServer } from "./kbsyncServer"
import { tr } from "../localization"
import { showSignerStatusError, signerStatusScript } from "./statusCopy"

const dismissSigner = async (web: WebViewController | undefined, presentation: Promise<void> | undefined) => {
  try {
    web?.dismiss()
    await presentation?.catch(() => undefined)
  } finally {
    web?.dispose()
  }
}

let queue: Promise<unknown> = Promise.resolve()

const generateOnce = async (guid: string, dsid: string, useCache: boolean) => {
  if (useCache) {
    const cached = kbsyncCache.get(guid, dsid)
    if (cached !== null) return cached
  }

  const server = startKBSyncServer()
  let web: WebViewController | undefined
  let presentation: Promise<void> | undefined
  const started = Date.now()
  let stage = "load-page"
  const logStage = (next: string) => {
    stage = next
    console.log(`[kbsync] ${stage} +${Date.now() - started}ms`)
  }
  try {
    web = new WebViewController()
    if (!await web.loadURL(server.url)) throw new Error(tr("加载下载初始化资源失败"))
    const ready = await web.evaluateJavaScript<boolean>(`
      if (!document.getElementById("status") || !document.getElementById("detail")
          || typeof window.waitForDownloadPaint !== "function"
          || typeof window.sapGenerateKBSync !== "function") return false
      ${signerStatusScript("kbsync")}
    `)
    if (!ready) throw new Error(tr("下载初始化页面内容未加载完整"))
    logStage("present-page")
    presentation = web.present({ navigationTitle: tr("初始化下载") })
    // 及时处理展示失败；最终仍会等待展示结束后再释放 WebView。
    presentation.catch(() => undefined)
    logStage("wait-page-paint")
    await web.evaluateJavaScript<boolean>(`return waitForDownloadPaint()`)
    logStage("load-runtime")
    await web.evaluateJavaScript<boolean>(`return loadSapSigner()`)
    // 资源加载、编译也可能阻塞绘制，进入同步 guest 前再让页面绘制一次。
    await web.evaluateJavaScript<boolean>(`return waitForDownloadPaint()`)
    logStage("generate")
    const result = await web.evaluateJavaScript<string>(`
      return sapGenerateKBSync(${JSON.stringify(guid)}, ${JSON.stringify(dsid)})
    `)
    if (typeof result !== "string" || !result.length) {
      throw new Error(tr("下载初始化返回的 kbsync 为空"))
    }
    if (useCache) kbsyncCache.set(guid, dsid, result)
    logStage("complete")
    return result
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`[kbsync] ${stage} failed +${Date.now() - started}ms: ${message}`)
    await showSignerStatusError(web, error)
    throw error
  } finally {
    // Web 入口已在 finally 中关闭独立 guest；销毁页面释放 WASM 运行时。
    await dismissSigner(web, presentation).finally(() => server.stop())
  }
}

/** 单次生成；缓存未命中时创建独立环境，并在本次调用结束时关闭。 */
export const generateKBSync = (
  guid: string,
  dsid: string,
  options: SapSignerSessionOptions = {},
): Promise<string> => {
  if (typeof guid !== "string" || typeof dsid !== "string") {
    return Promise.reject(new TypeError(tr("GUID 和 DSID 必须为字符串")))
  }
  const normalizedGuid = guid.trim().replace(/:/g, "").toUpperCase()
  const decimalDSID = dsid.trim()
  if (!/^[0-9A-F]{12}$/.test(normalizedGuid)) {
    return Promise.reject(new TypeError(tr("GUID 必须为 6 字节十六进制设备标识")))
  }
  if (!/^[0-9]{1,20}$/.test(decimalDSID)) {
    return Promise.reject(new TypeError(tr("DSID 必须为非零 uint64 十进制字符串")))
  }
  const numericDSID = BigInt(decimalDSID)
  if (numericDSID === 0n || numericDSID > 0xffffffffffffffffn) {
    return Promise.reject(new TypeError(tr("DSID 必须为非零 uint64 十进制字符串")))
  }
  const useCache = options.useCache === true
  const result = queue.then(() => generateOnce(normalizedGuid, String(numericDSID), useCache))
  queue = result.catch(() => undefined)
  return result
}
