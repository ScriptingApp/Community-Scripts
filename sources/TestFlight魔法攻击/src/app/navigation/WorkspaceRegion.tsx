import { VStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useWorkspaceSection } from "./workspaceRoute"
import type { WorkspaceNavigation, WorkspaceSection } from "./workspaceRoute"
import { workspaceRegionMotion } from "../../motion"

// 宽屏的分区只更新可见性和位移，账号列表与中转任务本身不消费路由。
export const WorkspaceRegion = ({ navigation, section, work = false, width, children }: { navigation: WorkspaceNavigation; section: WorkspaceSection; work?: boolean; width?: number; children: VirtualNode }): VirtualNode => {
 const active = useWorkspaceSection(navigation) === section
 return <VStack spacing={0} frame={width === undefined ? { minWidth: 0, maxWidth: Infinity, maxHeight: Infinity } : { width, maxHeight: Infinity }} {...workspaceRegionMotion(active, work)}
   allowsHitTesting={active} accessibilityHidden={!active}>{children}</VStack>
}
