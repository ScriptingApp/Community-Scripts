// 调试日志仅在 DEBUG 开启时输出到 scripting-cli 终端，不保留内存日志。
// 只记长度，不记内容；私钥、PSK、PIN 等密钥材料一律不进日志。
// 需要调试时将 DEBUG 改为 true 后重跑。
export const DEBUG: boolean = false
const formatArg = (value: unknown): string => {
  if (typeof value === "string")
    return value
  if (value instanceof Error)
    return describeError(value)
  try {
    return JSON.stringify(value) ?? String(value)
  }
  catch {
    return String(value)
  }
}
export const debugLog = (tag: string, ...args: unknown[]): void => {
  if (!DEBUG)
    return
  const line: string = `[wloc:${tag}] ${args.map(formatArg).join(" ")}`
  console.log(line)
}
/**
 * 原生抛出的错误往往带 code / reason / permission 一类的附加字段，
 * 而 `${error}` 只会给一句 localizedDescription，把它们全抖出来。
 */
export const describeError = (error: unknown): string => {
  if (!(error instanceof Object))
    return String(error)
  const parts: string[] = []
  const anyError: Record<string, unknown> = error as Record<string, unknown>
  if (typeof anyError.name === "string")
    parts.push(`name=${anyError.name}`)
  if (typeof anyError.message === "string")
    parts.push(`message=${anyError.message}`)
  for (const key of Object.getOwnPropertyNames(error)) {
    if (key === "stack" || key === "message" || key === "name")
      continue
    let value: unknown
    try {
      value = anyError[key]
    }
    catch {
      continue
    }
    if (value === undefined)
      continue
    parts.push(`${key}=${typeof value === "object" ? JSON.stringify(value) : String(value)}`)
  }
  return parts.join(" ") || String(error)
}
