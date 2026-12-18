import { tr } from "../../localization"
import { build } from "./plist-complete.js"
import { parseBinary, parseXML, PlistParseError } from "./plist-parser"

export type PlistValue =
  | string
  | number
  | boolean
  | Date
  | Uint8Array
  | ArrayBuffer
  | PlistValue[]
  | { [key: string]: PlistValue | undefined }
  | null

const parseErrorCopy: Record<string, (...parameters: (string | number)[]) => string> = {
  PLIST_TOKEN_NOT_FOUND: token => tr("找不到: ") + token,
  PLIST_EXPECTED_TAG: () => tr("期望 \"<\""),
  PLIST_UNKNOWN_TAG: tag => tr("未知标签: ") + tag,
  PLIST_BINARY_TOO_SMALL: () => tr("二进制 plist 文件太小，格式无效"),
  PLIST_INVALID_OFFSET_SIZE: size => tr("无效的偏移大小: {0}", size),
  PLIST_INVALID_REFERENCE_SIZE: size => tr("无效的对象引用大小: {0}", size),
  PLIST_TOO_MANY_OBJECTS: count => tr("对象数量过多: {0}", count),
  PLIST_OBJECT_OUT_OF_RANGE: index => tr("对象索引越界: {0}", index),
  PLIST_OFFSET_OUT_OF_RANGE: offset => tr("偏移值越界: {0}", offset),
  PLIST_UNKNOWN_SIMPLE_TYPE: type => tr("未知的简单类型: 0x{0}", type),
  PLIST_UNSUPPORTED_FLOAT: type => tr("不支持的浮点类型: {0}", type),
  PLIST_UNSUPPORTED_DATE: type => tr("不支持的日期格式: {0}", type),
  PLIST_DICTIONARY_KEY_TYPE: type => tr("字典键必须是字符串，得到: {0}", type),
  PLIST_UNSUPPORTED_OBJECT: (type, marker) => tr("不支持的对象类型: 0x{0} (marker: 0x{1})", type, marker),
  PLIST_UNSUPPORTED_INTEGER: length => tr("不支持的整数长度: {0}", length),
  PLIST_LENGTH_TYPE: type => tr("期望长度标记为整数类型，得到: 0x{0}", type),
}

const parse = (input: string | Uint8Array | ArrayBuffer) => {
  try {
    if (typeof input === "string") return parseXML(input)
    const data = input instanceof Uint8Array ? input : new Uint8Array(input)
    const header = String.fromCharCode(...data.subarray(0, 8))
    return header.startsWith("bplist") ? parseBinary(data) : parseXML(new TextDecoder().decode(data))
  } catch (error) {
    if (!(error instanceof PlistParseError)) throw error
    const copy = parseErrorCopy[error.key]
    if (!copy) throw error
    throw new Error(copy(...error.parameters), { cause: error })
  }
}

export const plist = {
  build: build as (obj: unknown, options?: { format?: "xml" | "binary"; pretty?: boolean; indent?: string }) => string | Uint8Array,
  parse,
}
