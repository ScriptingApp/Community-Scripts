import type { Rect } from "scripting"
import { createStateSource } from "../../shared/EventBus"
import type { PreparationProgress, PreparationReport } from "../../rsd/developerImage/progress"

export type StartupPhase = "checking" | "loading" | "handoff" | "ready" | "error"
export type StartupLandmarkName = "brand" | "header" | "section" | "sidebar" | "work"
type Operation = (stop: () => boolean, report: PreparationReport) => Promise<void>
// 阶段只通知展示宿主；字节只通知笔程/读数。首页几何是非响应快照，不参与业务渲染。
export const createStartup = ({ reducedMotion = false }: { reducedMotion?: boolean } = {}) => {
  const phase = createStateSource<StartupPhase>("checking")
  const progress = createStateSource(0)
  const error = createStateSource("")
  const handoffStarted = createStateSource(false)
  const landmarks = new Map<StartupLandmarkName, Rect>()
  let handoffAt: number | undefined
  let systemReducedMotion = false
  let generation = 0, disposed = false, pending = false, operation: Operation | undefined
  const run = async (next: Operation): Promise<void> => {
    if (disposed || pending) return
    operation = next; pending = true
    const ticket = ++generation
    const stop = (): boolean => disposed || ticket !== generation
    handoffAt = undefined
    handoffStarted.write(false)
    phase.write("checking"); progress.write(0); error.write("")
    let shown = false
    const report = (value: PreparationProgress): void => {
      if (stop()) return
      if (value.stage === "download") {
        shown = true
        // CDN 重试可能从头传输；已写出的笔画不倒退。
        const fraction = value.total ? (value.completed ?? 0) / value.total : 0
        progress.write(Math.max(progress.read(), Math.min(1, Math.max(0, fraction))))
        phase.write("loading")
      }
    }
    try {
      await next(stop, report)
      if (!stop()) { progress.write(1); phase.write(shown ? "handoff" : "ready") }
    } catch (failure) {
      if (!stop()) { error.write(failure instanceof Error ? failure.message : String(failure)); phase.write("error") }
    } finally { if (ticket === generation) pending = false }
  }
  const dismiss = (): void => { generation++; pending = false; handoffAt = undefined; handoffStarted.write(false); phase.write("ready") }
  const finish = (): void => { if (!disposed && phase.read() === "handoff") phase.write("ready") }
  const beginHandoff = (reduce = false): void => {
    if (disposed || phase.read() !== "handoff" || handoffStarted.read()) return
    systemReducedMotion = reduce
    handoffAt = Date.now()
    handoffStarted.write(true)
  }
  const retry = (): void => { if (operation) void run(operation) }
  const dispose = (): void => { disposed = true; generation++; landmarks.clear() }
  return { phase, progress, error, handoffStarted, get handoffAt() { return handoffAt }, landmarks, get reducedMotion() { return reducedMotion || systemReducedMotion }, run, retry, dismiss, finish, beginHandoff, dispose }
}
export type StartupController = ReturnType<typeof createStartup>
