import { createStateSource, selectStateSource } from "../../shared/EventBus"
import type { PreparationProgress, PreparationReport } from "../../rsd/developerImage/progress"

type Operation = (stop: () => boolean, report: PreparationReport) => Promise<void>
// 控制器只属于本次工作区；进度订阅不经过 AppRoot 或中转业务 hook。
export const createPreparation = () => {
  const progress = createStateSource<PreparationProgress>({ stage: "idle" })
  const visible = selectStateSource(progress, value => value.stage !== "idle")
  let pending: Promise<void> | null = null, cancelled = false, disposed = false
  let retryOperation: Operation | undefined
  const report: PreparationReport = next => {
    if (cancelled || disposed) return
    const previous = progress.read()
    if (previous.stage === next.stage && previous.completed === next.completed && previous.total === next.total && previous.item === next.item && previous.error === next.error) return
    progress.write(next)
  }
  const run = (operation: Operation, externalStop: () => boolean = () => false): Promise<void> => {
    if (pending) return pending.catch(() => {}).then(() => run(operation, externalStop))
    if (disposed || externalStop()) return Promise.reject(new Error("操作已取消"))
    cancelled = false
    retryOperation = operation
    const stop = (): boolean => cancelled || disposed || externalStop()
    const work = Promise.resolve().then(() => operation(stop, report)).then(() => {
      if (!stop()) progress.write({ stage: "idle" })
    }).catch((error: unknown) => {
      if (!stop()) progress.write({ stage: "error", error: error instanceof Error ? error.message : String(error) })
      // 错误由独立准备页呈现；原中转操作仍获得失败结果供日志记录。
      throw error
    }).finally(() => { if (pending === work) pending = null })
    pending = work
    return work
  }
  const dismiss = (): void => { cancelled = true; progress.write({ stage: "idle" }) }
  const retry = (): void => { if (!pending && retryOperation) void run(retryOperation).catch(() => {}) }
  const dispose = (): void => { disposed = true; dismiss(); retryOperation = undefined }
  return { progress, visible, run, dismiss, retry, dispose }
}
export type PreparationController = ReturnType<typeof createPreparation>
