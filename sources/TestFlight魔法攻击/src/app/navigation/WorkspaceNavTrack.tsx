import { HStack, RoundedRectangle, ZStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../theme"
import type { WorkspaceSection } from "./workspaceRoute"
import { WorkspaceNavLabel, workspaceItems } from "./WorkspaceNavLabel"

// 镜片与文字 mask 共用几何，只移动外层，装饰层不接管输入。
export const WorkspaceNavTrack = ({ section, width }: { section: WorkspaceSection; width: number }): VirtualNode => {
 const theme = useTheme(), itemWidth = (width - 18) / 2
 const x = 6 + (section === "accounts" ? itemWidth + 6 : 0)
 const height = 44, radius = 11
 const frame = { width: itemWidth, height }, offset = { x, y: 0 }
 return <ZStack alignment="leading" frame={{ width, height: 56 }} allowsHitTesting={false} accessibilityHidden>
   <ZStack frame={frame} offset={offset}>
     <RoundedRectangle cornerRadius={radius} fill={theme.surface} />
   </ZStack>
   <HStack spacing={6} padding={6} frame={{ width, height: 56 }}
     mask={{ alignment: "leading", content: <RoundedRectangle cornerRadius={radius} fill={theme.textPrimary} frame={frame} offset={offset} /> }}>
     {workspaceItems.map(([id, title, icon]) => <WorkspaceNavLabel key={id} title={title} icon={icon} width={itemWidth}
       color={theme.textAccent} />)}
   </HStack>
 </ZStack>
}
