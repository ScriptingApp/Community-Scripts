// XML 只构建一次；签名与网络发送共用完全相同的 UTF-8 字节。
type Value = string | boolean | number | { [key: string]: Value }
const escape = (value: string): string => {
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)) throw new Error("登录内容含无效字符")
  return value.replace(/[&<>"'\r]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;", "\r": "&#13;" })[character]!)
}
const encode = (value: Value): string => {
  if (typeof value === "string") return `<string>${escape(value)}</string>`
  if (typeof value === "boolean") return value ? "<true/>" : "<false/>"
  if (typeof value === "number" && Number.isSafeInteger(value)) return `<integer>${value}</integer>`
  if (typeof value !== "object" || !value) throw new Error("登录参数格式不正确")
  return "<dict>" + Object.entries(value).map(([key, item]) => `<key>${escape(key)}</key>${encode(item)}`).join("") + "</dict>"
}
export const encodeLoginPlist = (value: Record<string, Value>): string => '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">' + encode(value) + '</plist>\n'
