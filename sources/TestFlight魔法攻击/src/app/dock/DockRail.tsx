import { useEffect, useMemo, useRef } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountSelection } from "../../pages/accounts/selection/controller"
import type { WorkspaceNavigation } from "../navigation/workspaceRoute"
import { useTheme } from "../../theme"
import { LiquidDock, LiquidDockPreview } from "../../components/LiquidDock"
import { createWorkspaceDock, workspaceDockAppearance } from "./workspaceDockAdapter"
import { dockFocus } from "./dockFocus"

type Props={selection:AccountSelection;navigation?:WorkspaceNavigation;width:number;editing:boolean;interactive?:boolean;decorated?:boolean}
// Business adapter only. No input recognizers, index/physics rules or material implementation here.
export const DockRail=({selection,navigation,width,editing,interactive=true,decorated=true}:Props):VirtualNode=>{
 const latest=useRef(navigation);latest.current=navigation
 const controller=useMemo(()=>createWorkspaceDock(selection,navigation,()=>latest.current),[selection,navigation?.source,navigation?.blocked])
 const theme=useTheme(),appearance=useMemo(()=>workspaceDockAppearance(theme),[theme])
 useEffect(()=>{if(!selection.confirmation.read())dockFocus(selection).write("done")},[editing,selection])
 // Disabled live rails must keep their Motion and measured anchor while a confirmation travels.
 // Only detached summaries are readonly; they share the business selection, never an input clock.
 return !navigation&&!interactive?<LiquidDockPreview controller={controller} appearance={appearance} width={width} modeId={editing?"editing":"navigation"} decorated={decorated}/>
   :<LiquidDock controller={controller} appearance={appearance} width={width<(editing?258:174)?width:undefined} interactive={interactive} decorated={decorated}/>
}
