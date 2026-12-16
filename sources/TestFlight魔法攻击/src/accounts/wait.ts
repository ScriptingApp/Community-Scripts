import type { AbortSignal } from "scripting"

// 轮询等待也响应取消，卸载后不再保留定时器。
export const waitForAccount = (milliseconds: number, signal?: AbortSignal): Promise<void> => new Promise((resolve, reject) => {
  if (signal?.aborted) { reject(new Error("请求已取消")); return }
  const finish = (): void => { signal?.removeEventListener("abort", abort); resolve() }
  const timer = setTimeout(finish, milliseconds)
  const abort = (): void => { clearTimeout(timer); signal?.removeEventListener("abort", abort); reject(new Error("请求已取消")) }
  signal?.addEventListener("abort", abort)
})
