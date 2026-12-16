type Closable = { close: () => Promise<void> }

// 发起原生关闭，但不让脚本退出等待关闭结果。
export const closeWithoutWaiting = (resource: Closable | null): void => {
  try { void resource?.close().catch((): void => {}) }
  catch { /* 清理不覆盖业务结果 */ }
}

export const closeQuietly = async (resource: Closable | null): Promise<void> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      Promise.resolve().then((): Promise<void> | undefined => resource?.close()),
      new Promise<void>((resolve: () => void): void => { timer = setTimeout(resolve, 2000) })
    ])
  } catch { /* 清理不覆盖业务结果 */ }
  finally { if (timer) clearTimeout(timer) }
}

export const bounded = async <T,>(work: Promise<T>, stop: () => boolean, cleanup?: (value: T) => Promise<void>, timeoutMs = 20000): Promise<T> => {
  let expired: boolean = false
  let timer: ReturnType<typeof setInterval> | undefined
  const begin: number = Date.now()
  try {
    return await Promise.race([
      work.then(async (value: T): Promise<T> => {
        if (!expired && !stop()) return value
        await cleanup?.(value)
        throw new Error("操作已取消")
      }),
      new Promise<never>((_resolve: (value: never) => void, reject: (error: Error) => void): void => {
        timer = setInterval((): void => {
          if (!stop() && Date.now() - begin < timeoutMs) return
          expired = true
          reject(new Error(stop() ? "操作已取消" : "设备操作超时"))
        }, 100)
      })
    ])
  } finally { if (timer) clearInterval(timer) }
}
