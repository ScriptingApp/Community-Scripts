import { createStateSource, type StateSource } from "../../shared/EventBus"
import { useBusState } from "../../hooks/useBusState"
import { workspaceAnimation } from "../../motion"
export type WorkspaceSection = "relay" | "accounts"
import type { CardOrigin } from "../../pages/accounts/presentation/CardSource"
import type { Rect } from "scripting"
export type WorkspaceNavigation = { source: StateSource<WorkspaceSection>; onSelect: (section: WorkspaceSection) => void; openMenu?: (section:WorkspaceSection, origin:CardOrigin, anchor?:Rect, onPresented?:()=>void)=>boolean|void; blocked?:StateSource<boolean> }

// 路由是 bus 快照，根工作台只持有控制器，不订阅当前页面。
export const createWorkspaceRoute = (initial: WorkspaceSection = "relay") => {
 const source = createStateSource(initial)
 return { source, onSelect: (next: WorkspaceSection): void => source.write(next) }
}
const animateNavigation = (change: () => void): void => { void withAnimation(workspaceAnimation(), change) }
export const useWorkspaceSection = (navigation: WorkspaceNavigation): WorkspaceSection =>
 useBusState(navigation.source, animateNavigation)
