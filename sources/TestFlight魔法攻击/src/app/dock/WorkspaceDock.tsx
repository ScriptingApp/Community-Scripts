import { Text, ZStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useBusState } from "../../hooks/useBusState"
import { useTheme } from "../../theme"
import { selectionDockAnimation } from "../../motion"
import { useEffect, useMemo, useState } from "scripting"
import { scheduleUI } from "../../hooks/scheduleUI"
import { animateDockState } from "./dockFocus"
import { selectStateSource } from "../../shared/EventBus"
import type { AccountSelection } from "../../pages/accounts/selection/controller"
import type { WorkspaceNavigation } from "../navigation/workspaceRoute"
import { DockRail } from "./DockRail"
import { dockStyle } from "./dockStyle"

// toolbar 外框固定；只有内部同一底栏在两种宽度之间形变，不影响页面尺寸。
export const WorkspaceDock = ({ selection, navigation, width, enabled = true, selectionOnly = false }: { selection: AccountSelection; navigation?: WorkspaceNavigation; width: number; enabled?: boolean; selectionOnly?: boolean }): VirtualNode => {
 return <ZStack frame={{ width: Math.min(dockStyle.hostWidth, width), height: dockStyle.hostHeight }} offset={{ x: 0, y: -10 }}
   overlay={{ alignment: "top", content: <SelectionFeedback selection={selection} /> }}>
   <DockLayers selection={selection} navigation={navigation} width={width} enabled={enabled} selectionOnly={selectionOnly} />
 </ZStack>
}
const DockLayers = ({ selection, navigation, width, enabled, selectionOnly }: { selection: AccountSelection; navigation?: WorkspaceNavigation; width: number; enabled: boolean; selectionOnly: boolean }): VirtualNode => {
 // 宽度、镜片和图标已有原生 animation；订阅只经 scheduleUI 提交，避免再套一层动画事务。
 const editing = useBusState(selection.editing, immediateHandoff)
 const [awaySource] = useState(() => selectStateSource(selection.confirmation, origin => !!origin))
 const away = useBusState(awaySource, immediateHandoff)
 const railWidth = Math.min(editing ? dockStyle.actionsWidth : dockStyle.navigationWidth, width)
 return <ZStack frame={{ width: Math.min(dockStyle.hostWidth, width), height: dockStyle.hostHeight }}>
   <DockRail selection={selection} navigation={navigation} width={railWidth} editing={editing} interactive={enabled && !away}
     opacity={!away && (!selectionOnly || editing) ? 1 : 0}
     allowsHitTesting={enabled && !away && (!selectionOnly || editing)} accessibilityHidden={away || selectionOnly && !editing}
     animation={{ animation: selectionDockAnimation(), value: editing }} />
 </ZStack>
}
const immediateHandoff = (change: () => void): void => change()

const SelectionFeedback = ({ selection }: { selection: AccountSelection }): VirtualNode => {
 const source = useMemo(() => selectStateSource(selection.controls,
   ({ message, operation, completed, total }) => ({ message, operation, completed, total }),
   (a, b) => a.message === b.message && a.operation === b.operation && a.completed === b.completed && a.total === b.total), [selection])
 const theme = useTheme(), state = useBusState(source)
 const confirmation = useBusState(selection.confirmation, immediateHandoff)
 const [visible, setVisible] = useState(!!state.message)
 useEffect(() => {
   let active = true, hideTask: ReturnType<typeof setTimeout> | undefined
   const reveal = scheduleUI(() => { if (active) animateDockState(() => { if (active) setVisible(!confirmation && !!state.message) }) })
   const timer = !confirmation && state.message && !state.operation ? setTimeout(() => {
     hideTask = scheduleUI(() => { if (active) animateDockState(() => { if (active) setVisible(false) }) })
   }, 2000) : undefined
   return () => { active = false; clearTimeout(reveal); clearTimeout(timer); clearTimeout(hideTask) }
 }, [state.message, state.operation, confirmation])
 const message = state.operation ? `${state.operation === "refreshing" ? "正在刷新" : "正在删除"} ${state.completed} / ${state.total}` : state.message
 const shown = !confirmation && !!message && (!!state.operation || visible)
 return <Text font={{ name: "PingFangSC-Regular", size: 10 }} foregroundStyle={state.message.includes("失败") ? theme.statusDanger : theme.textSecondary}
   opacity={shown ? 1 : 0} frame={{ height: 18 }} offset={{ x: 0, y: shown ? -26 : 28 }} scaleEffect={shown ? 1 : 0.68}
   animation={{ animation: selectionDockAnimation(), value: shown }} contentTransition="numericText" allowsHitTesting={false}>{message}</Text>
}
