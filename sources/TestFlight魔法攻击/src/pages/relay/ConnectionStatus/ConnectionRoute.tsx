import { Text, HStack, Circle, VStack, Image, Spacer, RoundedRectangle } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../useRelay"
import { useTheme } from "../../../theme"
import { typography } from "../../../typography"
import { useLoopbackPhase } from "../useLoopbackState"
import { PathSignal } from "./PathSignal"

export const ConnectionRoute = ({ model, compact = false }: { model: Pick<RelayModel, "hasPairing" | "loopback">; compact?: boolean }): VirtualNode => {
 const theme = useTheme(), state = useLoopbackPhase(model.loopback)
 const icon = (symbol: string): VirtualNode => <Image systemName={symbol} font={16} foregroundStyle={theme.accent} frame={{ width: 33, height: 33 }}
   background={{ style: theme.background, shape: { type: "rect", cornerRadius: 11 } }}
   overlay={<RoundedRectangle cornerRadius={11} stroke={theme.border} allowsHitTesting={false} />} accessibilityHidden />
 // 延迟文字宽度改变时整条路线一起移动，避免标记自身的动画接管横向布局。
 if (compact) return <VStack geometryGroup spacing={5} frame={{ width: 33 }} allowsHitTesting={false} accessibilityHidden>
   {icon("iphone")}<PathSignal state={state} />{icon("externaldrive")}
 </VStack>
 const stop = (symbol: string, title: string, detail: string, filled: boolean): VirtualNode => <HStack spacing={12} frame={{ maxWidth: Infinity }}>
   {icon(symbol)}
   <VStack alignment="leading" spacing={5}><Text font={typography.body}>{title}</Text><Text font={{ name: "PingFangSC-Regular", size: 9 }} foregroundStyle={theme.textSecondary}>{detail}</Text></VStack><Spacer />
   <Circle fill={filled ? theme.accent : "clear"} stroke={theme.accent} frame={{ width: 4, height: 4 }} accessibilityHidden />
 </HStack>
 return <VStack alignment="leading" spacing={5} padding={{ top: 24 }}>
   {stop("iphone", "当前设备", model.hasPairing ? "已配对" : "等待建立信任", false)}
   <HStack spacing={28} padding={{ leading: 15 }}>
     <PathSignal state={state} />
     <Text font={{ name: "PingFangSC-Regular", size: 8 }} foregroundStyle={theme.textSecondary}>私有连接</Text>
   </HStack>
   {stop("externaldrive", "中转服务", "自定义地址", true)}
 </VStack>
}
