import { toBase64 } from "../core/bytes"

const escape = (value: string): string => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[character]!)
const encode = (value: DeviceServices.PlistValue): string => {
  if (value instanceof Uint8Array) return `<data>${toBase64(value)}</data>`
  if (typeof value === "string") return `<string>${escape(value)}</string>`
  if (typeof value === "boolean") return value ? "<true/>" : "<false/>"
  if (typeof value === "bigint" || (typeof value === "number" && Number.isSafeInteger(value))) return `<integer>${value}</integer>`
  if (Array.isArray(value)) return `<array>${value.map(encode).join("")}</array>`
  if (!value || typeof value !== "object" || value instanceof Date) throw new Error("开发者镜像参数格式无效")
  return `<dict>${Object.entries(value).map(([key, item]) => `<key>${escape(key)}</key>${encode(item)}`).join("")}</dict>`
}
export const imagePlist = (value: DeviceServices.PlistValue): string => '<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0">' + encode(value) + '</plist>'
export const plistString = (xml: string, key: string): string | null => {
  // 这里只接收内部固定协议键，不接收用户输入。
  return xml.match(new RegExp(`<key>${key}</key>\\s*<string>([^<]*)</string>`))?.[1] ?? null
}
