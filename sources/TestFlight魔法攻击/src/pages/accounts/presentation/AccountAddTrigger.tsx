import { HStack, Image, RoundedRectangle, Text, VStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../../theme"
import { CardSource, type CardOrigin } from "./CardSource"
import { accountCardHeight } from "./geometry"
import type { AccountSelection } from "../selection/controller"
import { useBusState } from "../../../hooks/useBusState"
import { createStateSource, type StateSource } from "../../../shared/EventBus"
const idle = createStateSource(false)

export type AddTriggerKind = "header" | "grid"
export const AccountAddSummary = ({ kind, wide, width }: { kind: AddTriggerKind; wide: boolean; width: number }): VirtualNode => {
  const theme = useTheme()
  if (kind === "grid") return <VStack spacing={12} frame={{ width, height: accountCardHeight(wide) }} foregroundStyle={theme.textSecondary}
    overlay={<RoundedRectangle cornerRadius={24} stroke={{ shapeStyle: theme.border, strokeStyle: { lineWidth: 1, dash: [4, 4] } }} allowsHitTesting={false} />}>
    <Image systemName="plus" font={24} foregroundStyle={theme.accent} /><Text font={{ name: "PingFangSC-Regular", size: 12 }}>再添一个商店账号</Text>
  </VStack>
  const compact = kind === "header" && !wide
  return <HStack spacing={7} frame={{ width: compact ? 44 : 116, height: 44 }} foregroundStyle={compact ? theme.accent : theme.actionPrimaryForeground}
    background={{ style: compact ? theme.background : theme.actionPrimaryBackground, shape: { type: "rect", cornerRadius: 13 } }} contentShape={{ type: "rect", cornerRadius: 13 }}
    overlay={compact ? <RoundedRectangle cornerRadius={13} stroke={theme.border} allowsHitTesting={false} /> : undefined}>
    <Image systemName="plus" font={compact ? 19 : 14} />{compact ? null : <Text font={{ name: "PingFangSC-Regular", size: 12 }}>添加账号</Text>}
  </HStack>
}
export const AccountAddTrigger = ({ kind, wide, width = 116, hidden, hiddenSource, open, selection }: { kind: AddTriggerKind; wide: boolean; width?: number; hidden: boolean; hiddenSource?: StateSource<boolean>; open: (kind: AddTriggerKind, origin: CardOrigin) => void; selection?: AccountSelection }): VirtualNode => {
  const editing = useBusState(selection?.editing ?? idle)
  return <CardSource hidden={hidden} hiddenSource={hiddenSource} disabled={editing} label="添加账号" open={origin => open(kind, origin)}>
    <VStack opacity={editing ? 0.35 : 1}><AccountAddSummary kind={kind} wide={wide} width={width} /></VStack>
  </CardSource>
}
