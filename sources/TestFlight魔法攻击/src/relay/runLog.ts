export type LogSubscription = (listener: (logs: string) => void) => () => void

export const readLogLine = (line: string): { time: string; message: string } => {
  const match = /^\[(\d{2}:\d{2}:\d{2})\] (.*)$/.exec(line)
  return match ? { time: match[1], message: match[2] } : { time: "—", message: line }
}

// 日志更新由运行详情负责，不进入工作台的布局状态。
export const createRunLog = (now: () => Date = () => new Date()) => {
  let lines: string[] = []
  let snapshot = ""
  const listeners = new Set<(logs: string) => void>()
  const read = (): string => snapshot
  const publish = (): void => {
    const next = lines.join("\n")
    if (next === snapshot) return
    snapshot = next
    // 原生状态更新可能同步重新绑定订阅。遍历实时 Set 时，
    // 本轮删除后又加入的监听器会被重复访问，因此先固定监听器快照。
    const current = [...listeners]
    current.forEach(listener => listener(next))
  }
  const append = (message: string): void => {
    const date = now()
    const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(value => String(value).padStart(2, "0")).join(":")
    // 拆行前先限制输入长度：一条多行协议错误会占据多个界面行。
    const input = message.length > 20480 ? `${message.slice(0, 20479)}…` : message
    const entries = input.split(/\r?\n/).slice(0, 40).map(line => `[${time}] ${line.length > 512 ? `${line.slice(0, 511)}…` : line}`)
    lines = [...lines, ...entries].slice(-40)
    publish()
  }
  const clear = (): void => {
    lines = []
    publish()
  }
  const subscribe: LogSubscription = listener => {
    listeners.add(listener)
    listener(snapshot)
    return () => { listeners.delete(listener) }
  }
  return { read, append, clear, subscribe }
}
