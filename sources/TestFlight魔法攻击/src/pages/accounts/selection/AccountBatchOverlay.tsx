import { ScrollView, useRef } from "scripting"
import type { Point, Rect, Size, VirtualNode } from "scripting"
import { useBusState } from "../../../hooks/useBusState"
import { useTheme } from "../../../theme"
import { AccountExpansion } from "../presentation/AccountExpansion"
import { AccountConfirmation } from "../AccountConfirmation/AccountConfirmation"
import { deleteAccountFrame } from "../presentation/geometry"
import type { AccountSelection } from "./controller"
import { useMeasuredCardHeight } from "../presentation/useMeasuredCardHeight"
import { DockRail } from "../../../app/dock/DockRail"
import { dockStyle } from "../../../app/dock/dockStyle"

export const AccountBatchOverlay = ({ selection, viewport, topOffset, leftOffset, coordinateOrigin = { x: 0, y: 0 }, expandedChanged }: { selection: AccountSelection; viewport: Size; topOffset: number; leftOffset: number; coordinateOrigin?: Point; expandedChanged: (active: boolean) => void }): VirtualNode | null => {
 const origin = useBusState(selection.confirmation, immediateHandoff)
 if (!origin) return null
 return <BatchExpansion selection={selection} viewport={viewport} topOffset={topOffset} leftOffset={leftOffset} coordinateOrigin={coordinateOrigin} expandedChanged={expandedChanged} />
}
const BatchExpansion = ({ selection, viewport, topOffset, leftOffset, coordinateOrigin, expandedChanged }: { selection: AccountSelection; viewport: Size; topOffset: number; leftOffset: number; coordinateOrigin: Point; expandedChanged: (active: boolean) => void }): VirtualNode | null => {
 const origin = selection.confirmation.read(), state = useBusState(selection.controls), mode = useBusState(selection.mode), theme = useTheme()
 const count = useRef(state.total), [height, updateHeight] = useMeasuredCardHeight(214, 1)
 if (!origin) return null
 const target = deleteAccountFrame(viewport, height)
 // 工具栏测量为全局坐标，形变宿主使用自己的坐标；两端在这里统一换算。
 const local = (frame: Rect): Rect => ({ ...frame, x: frame.x - coordinateOrigin.x, y: frame.y - coordinateOrigin.y })
 // 删除可能在原生测量提交前完成；终点尺寸由目标模式决定，测量只提供当前位置中心。
 const destination = (): Rect => {
   const frame = origin.current()
   const width = selection.editing.read() ? frame.width : Math.min(dockStyle.navigationWidth, origin.frame.width, frame.width)
   return local({ ...frame, x: frame.x + (frame.width - width) / 2, width })
 }
 return <AccountExpansion reopenOnReturn={false} source={local(origin.frame)} getSource={destination} target={target} viewport={viewport} topOffset={topOffset} leftOffset={leftOffset}
   sourceRadius={dockStyle.actionsRadius} sourceSurface={{ fill: theme.navigationSurface, border: theme.navigationBorder, shadow: theme.navigationShadow, glass: true }} onExpandedChange={expandedChanged} onClosed={selection.closed} bindClose={selection.bindClose}
   summary={(returning, frame) => <DockRail selection={selection} width={frame.width} editing={returning ? selection.editing.read() : selection.confirmationEditing.read()} interactive={false} decorated={false} />}>
   <ScrollView clipped><AccountConfirmation title={`删除 ${count.current} 个账号？`} width={target.width} onHeight={updateHeight}
     message="将移除所选账号在中转上的全部上下文与 App 列表，账号卡片也会一起移除。"
     error={state.message.includes("失败") ? state.message : undefined} animateError
     cancel={{ title: "取消", disabled: mode.busy, action: selection.dismiss }}
     confirm={{ title: mode.busy ? `删除中 ${state.completed}/${state.total}` : state.message.includes("失败") ? "重试失败项" : "删除账号", symbol: "trash", disabled: mode.busy, action: () => { void selection.remove() } }} />
   </ScrollView>
 </AccountExpansion>
}

// 几何动画的 removed 已完成；卸载与源底栏恢复直接交还，不再附加淡出事务。
const immediateHandoff = (change: () => void): void => change()
