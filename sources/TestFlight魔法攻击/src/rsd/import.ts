import { fromBase64, toBase64 } from "./core/bytes"
import type { PairingRecord } from "./core/pairing"

const MAX_FILE_BYTES: number = 64 * 1024

type XMLField = { type: "string" | "data"; text: string }

// 当前未提供通用原生 plist parser；只接受现有 export.ts 的平面 XML 格式。
// 不支持 binary plist、嵌套值、注释或自定义 DTD，不解析/加载外部实体。
const decodeXMLString = (text: string): string => {
  if (/[<\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) throw new Error("plist 字符串包含非法字符")
  if (/&(?!(?:amp|lt|gt|quot|apos);)/.test(text)) throw new Error("plist 包含不支持的 XML 实体")
  const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }
  return text.replace(/&(amp|lt|gt|quot|apos);/g, (_match: string, name: string): string => entities[name])
}

const parseFields = (xml: string): Map<string, XMLField> => {
  const root: RegExpMatchArray | null = xml.match(/^\uFEFF?\s*(?:<\?xml\s+version="1\.0"(?:\s+encoding="UTF-8")?\s*\?>\s*)?(?:<!DOCTYPE plist PUBLIC "-\/\/Apple\/\/DTD PLIST 1\.0\/\/EN" "http:\/\/www\.apple\.com\/DTDs\/PropertyList-1\.0\.dtd">\s*)?<plist\s+version="1\.0"\s*>\s*<dict>([\s\S]*?)<\/dict>\s*<\/plist>\s*$/)
  if (!root) throw new Error("仅支持导出格式的 XML plist（不支持 binary plist）")
  const body: string = root[1]
  const fields: Map<string, XMLField> = new Map<string, XMLField>()
  const entry: RegExp = /\s*<key>([^<]*)<\/key>\s*<(string|data)>([^<]*)<\/(string|data)>/y
  let offset: number = 0
  while (body.slice(offset).trim().length > 0) {
    entry.lastIndex = offset
    const match: RegExpExecArray | null = entry.exec(body)
    if (!match || match[2] !== match[4]) throw new Error("plist 字段结构或类型无效")
    const key: string = decodeXMLString(match[1])
    if (fields.has(key)) throw new Error("plist 包含重复字段")
    const type: "string" | "data" = match[2] === "string" ? "string" : "data"
    fields.set(key, { type, text: match[3] })
    offset = entry.lastIndex
  }
  return fields
}

const readKey = (fields: Map<string, XMLField>, name: string, length: number): Uint8Array => {
  const field: XMLField | undefined = fields.get(name)
  if (!field || field.type !== "data") throw new Error(`plist 的 ${name} 必须为 data`)
  const text: string = field.text.replace(/[\t\n\r ]/g, "")
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text)) {
    throw new Error(`plist 的 ${name} 不是合法 base64`)
  }
  const bytes: Uint8Array = fromBase64(text)
  if (bytes.length !== length || toBase64(bytes) !== text) {
    bytes.fill(0)
    throw new Error(`plist 的 ${name} 必须为规范 base64，解码长度为 ${length} 字节`)
  }
  return bytes
}

const parseRecord = (xml: string): PairingRecord => {
  if (new TextEncoder().encode(xml).byteLength > MAX_FILE_BYTES) throw new Error("配对内容不能超过 64 KiB")
  const fields: Map<string, XMLField> = parseFields(xml)
  const identifier: XMLField | undefined = fields.get("identifier")
  if (!identifier || identifier.type !== "string") throw new Error("plist 的 identifier 必须为 string")
  const value: string = decodeXMLString(identifier.text)
  if (!value.trim()) throw new Error("plist 的 identifier 不能为空")
  // 私钥最后解析，后续无其他字段解析失败导致已分配私钥遗留。
  const publicKey: Uint8Array = readKey(fields, "public_key", 32)
  const altIrk: Uint8Array = readKey(fields, "alt_irk", 16)
  const privateKey: Uint8Array = readKey(fields, "private_key", 32)
  return { identifier: value, publicKey, privateKey, altIrk, deviceName: "导入的设备", deviceUDID: "" }
}

export type ImportSource = "file" | "text"

export const pickPairing = async (source: ImportSource): Promise<PairingRecord | null> => {
  try {
    if (source === "file") return await pickFile()
    const text: string | null = await Dialog.prompt({
      title: "输入配对内容",
      message: "粘贴 XML pairing.plist 内容",
      placeholder: "粘贴 XML plist",
      confirmLabel: "验证并导入",
      cancelLabel: "取消"
    })
    if (text == null || !text.trim()) return null
    return parseRecord(text)
  } catch (error: unknown) {
    if (isCancelled(error)) return null
    throw error
  }
}

const isCancelled = (error: unknown): boolean => {
  const message: string = error instanceof Error ? error.message : String(error)
  const details: { code?: unknown; domain?: unknown } = error && typeof error === "object" ? error : {}
  return /cancelled|canceled|取消|NSUserCancelledError/i.test(message) || details.code === 3072 && details.domain === "NSCocoaErrorDomain"
}

const pickFile = async (): Promise<PairingRecord | null> => {
  try {
    const paths: string[] = await DocumentPicker.pickFiles({ types: ["com.apple.property-list"], allowsMultipleSelection: false })
    const path: string | undefined = paths?.[0]
    if (!path) return null
    const stat: Awaited<ReturnType<typeof FileManager.stat>> = await FileManager.stat(path)
    if (stat.type !== "file" || !Number.isSafeInteger(stat.size) || stat.size <= 0 || stat.size > MAX_FILE_BYTES) {
      throw new Error("请选择不超过 64 KiB 的非空 plist 文件")
    }
    const bytes: Uint8Array = await FileManager.readAsBytes(path)
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_FILE_BYTES) throw new Error("plist 文件大小超出限制")
    const xml: string = new TextDecoder("utf-8", { fatal: true }).decode(bytes)
    return parseRecord(xml)
  } finally {
    DocumentPicker.stopAcessingSecurityScopedResources()
  }
}
