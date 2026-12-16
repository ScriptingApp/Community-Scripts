import { getAppLanguage, tr } from "../localization"
import { displayError } from "../localization/feedback"

export const showSignerStatusError = (web: WebViewController | undefined, error: unknown) =>
  Promise.try(() => web?.evaluateJavaScript(`setSigningError(${JSON.stringify(displayError(error))})`)).catch(() => undefined)

export const signerStatusScript = (mode: "sap" | "kbsync") => {
  const download = mode === "kbsync"
  const copy = {
    language: getAppLanguage(),
    title: download ? tr("初始化下载") : tr("SAP 签名"),
    status: download ? tr("初始化下载，请稍等") : tr("正在准备签名"),
    detail: download ? tr("正在准备下载所需数据，请勿关闭页面") : tr("正在加载 SAP 签名引擎，请稍候"),
    failure: download ? tr("下载初始化失败") : tr("签名失败"),
    paintTimeout: tr("下载初始化页面未能完成绘制"),
    notVisible: tr("下载初始化页面不可见"),
  }
  return `return configureSigningPage(${JSON.stringify(copy)})`
}
