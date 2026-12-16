import { StartupLandmark } from "../../../app/startup/context"
import { VStack, HStack, Circle, Image, Text, Button, Spacer, ProgressView } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../useRelay"
import { useTheme } from "../../../theme"
import { PaperRule } from "../../../PaperElements"
import { ConnectionRoute } from "./ConnectionRoute"
import { useLoopbackPhase, useLoopbackLatency, useLoopbackMessage } from "../useLoopbackState"
import { typography } from "../../../typography"
export const LoopbackStatus = ({ model, width, compact = false }: { model: RelayModel; width: number; compact?: boolean }): VirtualNode => {
 const theme = useTheme(), state = useLoopbackPhase(model.loopback)
 const ready = state === "ready", checking = state === "checking"
 return <VStack spacing={0} frame={{ width }} padding={{ top: compact ? 16 : 23, bottom: compact ? 19 : 0 }}>
   {compact ? null : <PaperRule crease />}
   <HStack spacing={compact ? 7 : 6} frame={{ maxWidth: Infinity, minHeight: compact ? 52 : 43 }} padding={{ top: compact ? 9 : 4 }}>
     {checking ? <ProgressView controlSize="mini" frame={{ width: 8, height: 8 }} tint={theme.statusActive} /> : <Circle fill={ready ? theme.statusSuccess : theme.statusNeutral} frame={{ width: 5, height: 5 }} accessibilityHidden />}
     <Text font={{ name: "PingFangSC-Regular", size: compact ? 10 : 9 }} foregroundStyle={theme.textSecondary}>回环通道</Text>
     <Text font={{ name: "PingFangSC-Regular", size: compact ? 10 : 9 }} foregroundStyle={ready ? theme.statusSuccess : theme.statusNeutral} contentTransition="opacity">
       {checking ? "校验中" : ready ? "有响应" : state === "error" ? "检查失败" : "未响应"}
     </Text><Spacer minLength={0} />
     <LoopbackLatency model={model} compact={compact} ready={ready} />
     <Button action={model.loopback.refresh} disabled={model.busy || checking} buttonStyle="plain" accessibilityLabel="重新校验回环通道">
       <Image systemName="arrow.clockwise" font={12} foregroundStyle={theme.iconSecondary} frame={{ width: 44, height: 44 }} contentShape="rect" />
     </Button>
   </HStack>
   {compact ? <StartupLandmark name="section"><PaperRule crease /></StartupLandmark> : null}
   {!ready && !checking ? <LoopbackMessage model={model} /> : null}
 </VStack>
}

// 延迟只更新锚点文字；路线保持同一子树，并继续与锚点一起布局移动。
const LoopbackLatency = ({ model, compact, ready }: { model: RelayModel; compact: boolean; ready: boolean }): VirtualNode => {
 const theme = useTheme(), latency = useLoopbackLatency(model.loopback)
 return <Text font={typography.micro} foregroundStyle={theme.textSecondary} contentTransition="opacity"
       overlay={compact ? { alignment: "top", content: <VStack spacing={0} fixedSize offset={{ x: 0, y: -128 }} allowsHitTesting={false}><ConnectionRoute model={model} compact /></VStack> } : undefined}>{ready && latency !== undefined ? `${latency} ms` : "—"}</Text>
}
const LoopbackMessage = ({ model }: { model: RelayModel }): VirtualNode => {
 const theme = useTheme(), message = useLoopbackMessage(model.loopback)
 return <Text font={typography.caption} foregroundStyle={theme.textSecondary} padding={{ top: 8 }} frame={{ maxWidth: Infinity, alignment: "leading" }}>{message}</Text>
}
