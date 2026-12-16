import { HStack, ZStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useStableAction } from "../../hooks/useStableAction"
import { useTheme } from "../../theme"
import { WorkspaceNavTrack } from "./WorkspaceNavTrack"
import { WorkspaceNavButton } from "./WorkspaceNavButton"
import { workspaceItems } from "./WorkspaceNavLabel"
import { useWorkspaceSection } from "./workspaceRoute"
import type { WorkspaceNavigation, WorkspaceSection } from "./workspaceRoute"

type Props = WorkspaceNavigation & { width: number; enabled?: boolean; decorated?: boolean }
export const WorkspaceNav = (props: Props): VirtualNode => <RoutedWorkspaceNav {...props} />
const RoutedWorkspaceNav = (props: Props): VirtualNode => <NavigationButtons {...props} section={useWorkspaceSection(props)} />
const NavigationButtons = ({ section, onSelect, openMenu, width, enabled = true, decorated = true }: Props & { section: WorkspaceSection }): VirtualNode => {
 const theme = useTheme()
 // 原生 Button 只发出路由事件；镜片位置由 section 派生，没有额外手势／吸附状态。
 const activate = useStableAction((id: WorkspaceSection): void => { if (enabled) onSelect(id) })
 return <ZStack alignment="leading" frame={{ width, height: 56 }}
   background={decorated ? { style: theme.surfaceRecessed, shape: { type: "rect", cornerRadius: 15 } } : undefined}>
   <WorkspaceNavTrack section={section} width={width} zIndex={1} />
   <HStack spacing={6} padding={6}>
     {workspaceItems.map(([id, title, icon]) => <WorkspaceNavButton key={id} id={id} title={title} icon={icon} selected={section === id}
       width={(width - 18) / 2} enabled={enabled} activate={activate} openMenu={openMenu} />)}
   </HStack>
 </ZStack>
}
