import { createStateSource } from "../../shared/EventBus"
import type { AccountSelection } from "../../pages/accounts/selection/controller"
import { selectionDockAnimation } from "../../motion"

type DockTarget = "done" | "refresh" | "select" | "delete"
// 只服务底栏镜片与它的回缩摘要；不进入业务 controller，也不向页面广播。
// 弱引用跟随当前工作区生命周期，两个表面交还时读取同一个目标快照。
const targets = new WeakMap<AccountSelection, ReturnType<typeof createStateSource<DockTarget>>>()
export const dockFocus = (selection: AccountSelection) => {
  let target = targets.get(selection)
  if (!target) { target = createStateSource<DockTarget>("done"); targets.set(selection, target) }
  return target
}
export const animateDockState = (change: () => void): void => {
  void withAnimation(selectionDockAnimation(), change)
}
