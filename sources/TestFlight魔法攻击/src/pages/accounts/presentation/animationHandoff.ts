import { accountCardDuration } from "../../../motion"

// 收尾窗口内直接放行输入，不再排队等待；纸面生命周期仍等待原生完成。
export const animationInputTolerance = 80
type Task = () => boolean
export const createAnimationHandoff = () => {
  let locked = false, disposed = false
  let acceptsAfter = Infinity
  const request = (task: Task): void => {
    if (disposed || (locked && Date.now() < acceptsAfter)) return
    acceptsAfter = Infinity
    locked = true
    // 执行前仍需校验编辑状态等条件；被拒绝的任务不能留下锁。
    try { if (!task()) locked = false }
    catch (error) { locked = false; throw error }
  }
  const complete = (handoff: () => void): void => {
    if (disposed || !locked) return
    locked = false
    handoff()
  }
  const animationChanged = (expanded: boolean): void => {
    // 反向开合开启新的时间窗口，不继承先前回缩的放行时刻。
    acceptsAfter = expanded ? Infinity : Date.now() + accountCardDuration * 1000 - animationInputTolerance
  }
  const dispose = (): void => {
    disposed = true
  }
  return { request, complete, animationChanged, dispose }
}
