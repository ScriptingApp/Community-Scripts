import { CustomShape, Path2D, ZStack, Image, Circle, useMemo } from "scripting"
import { selectStateSource, type StateSource } from "../../../shared/EventBus"
import { useBusState } from "../../../hooks/useBusState"
import type { SelectionItem } from "./controller"
import { selectionSymbolAnimation } from "../../../motion"
import type { Point, Rect, VirtualNode } from "scripting"
import { useTheme } from "../../../theme"

// 轮廓预采样一次；CustomShape 只插值坐标，不写状态、不运行 JS 帧计时器。
const sample = (vertices: Point[], count: number): Point[] => {
 const lengths = [0]
 for (let i = 1; i < vertices.length; i++) lengths[i] = lengths[i - 1] + Math.hypot(vertices[i].x - vertices[i - 1].x, vertices[i].y - vertices[i - 1].y)
 return Array.from({ length: count }, (_, i) => {
   const distance = lengths[lengths.length - 1] * i / (count - 1)
   let index = 1
   while (index < lengths.length - 1 && lengths[index] < distance) index++
   const t = (distance - lengths[index - 1]) / (lengths[index] - lengths[index - 1]), a = vertices[index - 1], b = vertices[index]
   return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
 })
}
const points = (values: number[][]): Point[] => values.map(([x, y]) => ({ x, y }))
const arrow = sample(points([[6,18],[18,6],[7,6],[18,6],[18,17]]), 33)
const circle = Array.from({ length: 33 }, (_, i) => ({ x: 12 + 9 * Math.cos(-Math.PI / 2 + i * Math.PI / 16), y: 12 + 9 * Math.sin(-Math.PI / 2 + i * Math.PI / 16) }))
const pencil = sample(points([[4,20],[5,15],[16,4],[20,8],[9,19],[4,20],[5,15],[9,19]]), 33)
const check = sample(points([[4,12],[10,18],[20,6]]), 33)
// 路径函数身份固定，每帧一次提交整组坐标，避免几十次跨桥 addLine。
const outline = (from: Point[], to: Point[]) => (value: number, rect: Rect): Path2D => {

 const t = Math.max(0, Math.min(1, value))
 const vertices = from.map((point, i) => ({ x: rect.x + (point.x + (to[i].x - point.x) * t) / 24 * rect.width, y: rect.y + (point.y + (to[i].y - point.y) * t) / 24 * rect.height }))
 return new Path2D(path => path.addLines(vertices))
}
const cardOutline = outline(arrow, circle), controlOutline = outline(pencil, check)
type Props = { editing?: boolean; selected?: boolean; control?: boolean; source?: StateSource<SelectionItem> }
export const SelectionSymbol = ({ source, editing = false, selected = false, control = false }: Props): VirtualNode =>
 <ZStack frame={{ width: control ? 20 : 24, height: control ? 20 : 24 }} accessibilityHidden allowsHitTesting={false}>
   {source ? <LiveCardOutline source={source} /> : <SymbolOutline editing={editing} control={control} />}
   {!control ? source ? <LiveSelectionCheck source={source} /> : <SelectionCheck selected={editing && selected} /> : null}
 </ZStack>

// 轮廓只听编辑模式；勾选不会重新创建 CustomShape 或重放箭头变圆动画。
const LiveCardOutline = ({ source }: { source: StateSource<SelectionItem> }): VirtualNode => {
 const editingSource = useMemo(() => selectStateSource(source, value => value.editing), [source])
 const editing = useBusState(editingSource), theme = useTheme(), value = editing ? 1 : 0

 return <CustomShape value={value} animation={{ animation: selectionSymbolAnimation(), value }}
   fill="clear" stroke={{ shapeStyle: theme.iconSecondary, strokeStyle: { lineWidth: 1.4, lineCap: "round", lineJoin: "round" } }} path={cardOutline} />
}
const SymbolOutline = ({ editing = false, control = false }: Props): VirtualNode => {

 const theme = useTheme(), value = editing ? 1 : 0
 return <CustomShape value={value} animation={{ animation: selectionSymbolAnimation(), value }} fill="clear"
   stroke={{ shapeStyle: control ? theme.textAccent : theme.iconSecondary, strokeStyle: { lineWidth: 1.4, lineCap: "round", lineJoin: "round" } }}
   path={control ? controlOutline : cardOutline} />
}
const LiveSelectionCheck = ({ source }: { source: StateSource<SelectionItem> }): VirtualNode => {
 const selectedSource = useMemo(() => selectStateSource(source, value => value.selected), [source])
 return <SelectionCheck selected={useBusState(selectedSource)} />
}
const SelectionCheck = ({ selected }: { selected: boolean }): VirtualNode => {
 const theme = useTheme()
 return <ZStack opacity={selected ? 1 : 0} scaleEffect={selected ? 1 : 0.65}>
   <Circle fill={theme.accent} frame={{ width: 20, height: 20 }} />
   <Image systemName="checkmark" font={10} foregroundStyle={theme.actionPrimaryForeground} />
 </ZStack>
}
