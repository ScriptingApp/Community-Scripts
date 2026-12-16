import { Button, GeometryReader, Rectangle, useRef } from "scripting"
import type { Rect, VirtualNode } from "scripting"
import { useStableAction } from "../../hooks/useStableAction"
import { useTheme } from "../../theme"
import type { WorkspaceSection } from "./workspaceRoute"
import type { WorkspaceNavigation } from "./workspaceRoute"
import { WorkspaceNavLabel } from "./WorkspaceNavLabel"

export const WorkspaceNavButton = ({ id, title, icon, selected, width, enabled, activate, openMenu }: {
  id: WorkspaceSection; title: string; icon: string; selected: boolean; width: number; enabled: boolean; activate: (id: WorkspaceSection) => void; openMenu?:WorkspaceNavigation["openMenu"]
}): VirtualNode => {
  const theme = useTheme()
  const action = useStableAction(() => activate(id)),origin=useRef<Rect|null>(null)
  const more=useStableAction(()=>{const frame=origin.current;if(enabled&&frame){activate(id);openMenu?.(id,{frame,current:()=>origin.current??frame})}})
  return <Button action={action} buttonStyle="plain" disabled={!enabled} accessibilityLabel={title} accessibilityAddTraits={selected ? "isSelected" : undefined}
    accessibilityActions={openMenu?[{name:"更多操作",action:more}]:undefined}
    onLongPressGesture={openMenu?{minDuration:450,perform:more}:undefined}
    background={openMenu?<GeometryReader coordinateSpaces={["global"]} allowsHitTesting={false}>{g=>{origin.current=g.frame("global");return <Rectangle fill="clear"/>}}</GeometryReader>:undefined}>
    <WorkspaceNavLabel title={title} icon={icon} width={width}
      color={theme.textSecondary} />
  </Button>
}
