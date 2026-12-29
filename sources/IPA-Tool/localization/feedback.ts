import { messages } from "./catalog"
import { tr, type MessageKey } from "../localization"

const messageKeys = Object.keys(messages) as MessageKey[]
const exact = new Map<string, MessageKey>(messageKeys.filter(key => !key.includes("{0}"))
  .flatMap(key => [key, ...messages[key]].map(value => [value, key] as const)))
const details: MessageKey[] = [
  "下载错误 HTTP {0}", "商店登录请求失败（HTTP {0}）", "请求失败（HTTP {0}）",
  "最多只能添加 {0} 个任务", "最多只能同时下载 {0} 个任务",
  "Apple 请求失败（代码 {0}）", "签名失败：{0}", "{0} 未找到应用",
  "❌未能获取 App ID {0} 的 tvOS 版本信息，如果是下架 App 请指定版本 ID 搜索",
  "❌账号登录信息不完整（缺少 Apple ID）。{0}。",
  "❌Apple 返回的登录信息不完整（缺少 Apple ID）。{0}。",
  "❌Apple 返回的登录信息不完整（缺少商店地区）。{0}。",
  "❌本地登录信息不完整（找不到已保存的登录会话）。{0}。",
  "❌本地登录信息不完整（缺少商店地区）。{0}。",
]
const formatters = details.flatMap(key => [key, ...messages[key]].map(text => {
  const [start, end] = text.split("{0}")
  return { key, start, end }
}))
const versionKey = "❌指定版本 ID {0} 不属于当前 {1} 平台"
const versionMessages = [versionKey, ...messages[versionKey]].map(text => {
  const pattern = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace("\\{0\\}", "(\\d+)").replace("\\{1\\}", "(iOS|tvOS)")
  return new RegExp(`^${pattern}$`)
})
const simple = (text: string) => {
  const key = exact.get(text)
  return key ? tr(key) : undefined
}

const knownMessage = (value: string): string | undefined => {
  const text = value.trim().replace(/^[A-Za-z]*Error:\s*/, "")
  const translated = simple(text)
  if (translated) return translated
  const appleCode = text.match(/^\(code: (-?\d+)\): (.+)$/)
  if (appleCode) {
    const message = simple(appleCode[2])
    return message ? tr("{0}（代码 {1}）", message.replace(/\.$/, ""), appleCode[1])
      : tr("Apple 请求失败（代码 {0}）", appleCode[1])
  }
  for (const loginHeading of ["❌登录失败", ...messages["❌登录失败"]]) {
    if (text.startsWith(`${loginHeading},`)) return tr("登录失败，请检查账号信息后重试")
  }
  for (const { key, start, end } of formatters) {
    if (!text.startsWith(start) || !text.endsWith(end)) continue
    const detail = text.slice(start.length, end ? -end.length : undefined)
    const mapped = /^-?\d+$/.test(detail) ? detail : simple(detail)
    if (mapped) return tr(key, mapped)
    if (key === "签名失败：{0}") return tr("签名失败")
  }
  const version = versionMessages.map(pattern => text.match(pattern)).find(Boolean)
  if (version) return tr(versionKey, version[1], version[2])
  if (/^this item is (?:no longer available|unavailable)\.?$/i.test(text)) return tr("此项目已不可用")
  if (/^invalid signature\.?$/i.test(text)) return tr("安装包签名无效")
  if (/^(?:timed out|(?:request |connection )?timeout|the request timed out\.?)$/i.test(text)) return tr("请求超时")
  if (/^(?:denied|permission denied|access denied)$/i.test(text)) return tr("没有访问权限")
}

export function displayInstallError(error: unknown): string {
  const value = error && typeof error === "object" && "message" in error ? error.message : error
  switch (value) {
    case "AFC_INVALID_TF_ARCHIVE": return tr("TestFlight 安装包损坏，请重新获取安装包。")
    case "AFC_UNSUPPORTED_TF_ARCHIVE": return tr("不支持此 TestFlight 安装包的压缩格式。")
    case "AFC_TF_ARCHIVE_ZIP64_REQUIRED": return tr("此 TestFlight 安装包需要 ZIP64，无法使用系统安装。")
    case "AFC_LZFSE_UNAVAILABLE": return tr("当前设备无法解压此 TestFlight 安装包。")
  }
  const deviceFailure = typeof value === "string" ? value.match(/^\w+：(.+)$/s) : undefined
  return deviceFailure ? displayError(deviceFailure[1], "系统拒绝安装")
    : displayError(error, "安装失败，请重试")
}

export function displayError(error: unknown, fallback: MessageKey = "操作失败，请重试"): string {
  const value = error && typeof error === "object" && "message" in error ? error.message : error
  if (typeof value === "string") {
    const translated = knownMessage(value)
    if (translated) return translated
    const lines = value.split(/\n|; /)
    if (lines.length > 1) {
      const localized = lines.map(knownMessage).filter(Boolean)
      if (localized.length) return [...new Set(localized)].join("\n")
    }
  }
  const status = error && typeof error === "object" && "status" in error ? error.status
    : typeof value === "string" ? value.trim().match(/^HTTP (\d{3})\b/)?.[1] : undefined
  if (/^[1-5]\d{2}$/.test(String(status))) return tr("请求失败（HTTP {0}）", status)
  return tr(fallback)
}

type AlertOptions = { title?: string; message: string; buttonLabel?: string }
export const showAlert = (options: AlertOptions) => Dialog.alert({
  buttonLabel: tr("确认"),
  ...options,
})

type ChoiceOptions = {
  title: string
  message?: string
  actions: { label: string; destructive?: boolean }[]
}
export const showActionSheet = async (options: ChoiceOptions) => {
  const cancelIndex = options.actions.length
  const choice = await Dialog.actionSheet({
    ...options,
    cancelButton: false,
    actions: [...options.actions, { label: tr("取消") }],
  })
  return choice === cancelIndex ? null : choice
}
