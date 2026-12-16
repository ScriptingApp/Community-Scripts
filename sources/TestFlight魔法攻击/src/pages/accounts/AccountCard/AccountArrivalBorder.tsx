import { RoundedRectangle } from "scripting"
import type { VirtualNode } from "scripting"
import { useBusState } from "../../../hooks/useBusState"
import { createStateSource, type StateSource } from "../../../shared/EventBus"
import { useTheme } from "../../../theme"

const idle = createStateSource(false)
const commit = (change: () => void): void => change()
// 落稳交还列表后，内收的完整轮廓淡回纸面；飞行中不绘制发光边。
export const AccountArrivalBorder = ({ source }: { source?: StateSource<boolean> }): VirtualNode => {
  const entering = useBusState(source ?? idle, commit), theme = useTheme()
  return <RoundedRectangle cornerRadius={23} fill="clear" padding={1}
    stroke={{ shapeStyle: theme.accountArrivalEdge, strokeStyle: { lineWidth: 1 } }}
    opacity={entering ? 0.6 : 0} animation={{ animation: Animation.easeOut(0.48), value: entering }}
    allowsHitTesting={false} accessibilityHidden />
}
