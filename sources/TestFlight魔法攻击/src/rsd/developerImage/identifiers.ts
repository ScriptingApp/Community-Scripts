// plist/XPC 的整数可能是 number 或 bigint；板号/芯片号需可精确转为 number。
export const unsignedIdentifier = (value: unknown, name: string): bigint => {
  if (typeof value !== "bigint" && !(typeof value === "number" && Number.isSafeInteger(value))) throw new Error(`设备未返回有效的${name}`)
  const integer = BigInt(value)
  if (integer < 0n || integer > 0xffffffffffffffffn) throw new Error(`设备返回的${name}超出范围`)
  return integer
}
export const smallIdentifier = (value: unknown, name: string): number => {
  const integer = unsignedIdentifier(value, name)
  if (integer > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error(`设备返回的${name}超出范围`)
  return Number(integer)
}
export class UnsupportedImageDevice extends Error {
  constructor() { super("当前设备不在传统开发者镜像的支持列表中，需要兼容镜像资源") }
}
