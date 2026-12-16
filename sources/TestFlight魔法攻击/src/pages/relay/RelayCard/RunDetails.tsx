import { VStack, HStack, Text, Button, Image, Spacer, GeometryReader, useState, useEffect } from "scripting"
import type { VirtualNode, Color } from "scripting"
import type { LogSubscription } from "../../../relay/runLog"
import { readLogLine } from "../../../relay/runLog"
import { useTheme, type RelayTheme } from "../../../theme"
import { useStableAction } from "../../../hooks/useStableAction"
import { useEntrance } from "../../../hooks/useEntrance"
import { useRunLogs } from "../useRunLogs"
import { ReportHeight } from "../../../layouts/ReportHeight"
import { PaperRule } from "../../../PaperElements"
import { layoutAnimation } from "../../../motion"
import { actionMetrics } from "./PrimaryAction"
import { typography } from "../../../typography"
import type { StateSource } from "../../../shared/EventBus"
import { useBusState } from "../../../hooks/useBusState"
const commit = (change: () => void): void => change()
// 请求由稳定 source 传递，实际展开仍交给详情自己的原生布局事务。
export const RunDetailsHost = ({ expanded, ...props }: { expanded: StateSource<boolean> & { write: (value: boolean) => void }; logs: string; subscribeLogs?: LogSubscription }): VirtualNode => {
 const value = useBusState(expanded, commit)
 return <RunDetails {...props} expanded={value} onChanged={expanded.write} />
}
const logColor = (line: string, theme: RelayTheme): Color => /失败|错误|超时/.test(line) ? theme.statusDanger : /配对完成|验证通过|启动成功/.test(line) ? theme.statusSuccess : theme.textSecondary
export const RunDetails = ({ logs, subscribeLogs, expanded, onChanged }: { logs: string; subscribeLogs?: LogSubscription; expanded: boolean; onChanged: (value: boolean) => void }): VirtualNode => {
 const theme = useTheme(), appeared = useEntrance()
 const [visibleExpanded, setVisibleExpanded] = useState(expanded)
 // 属性变化通过此原生视图自身的动画事务生效。
 useEffect(() => {
   let cancelled = false
   void withAnimation(layoutAnimation(), () => { if (!cancelled) setVisibleExpanded(expanded) })
   return () => { cancelled = true }
 }, [expanded])
 const liveLogs = useRunLogs(logs, subscribeLogs)
 const [contentHeight, setContentHeight] = useState<number | undefined>(undefined)
 const measureContent = (height: number): void => { if (height !== contentHeight) void withAnimation(layoutAnimation(), () => setContentHeight(height)) }
 const toggle = useStableAction(() => withAnimation(layoutAnimation(), () => onChanged(!expanded)))
 const lines = liveLogs ? liveLogs.split("\n") : []
 return <VStack geometryGroup transition={Transition.identity()} alignment="leading" spacing={0} frame={{ maxWidth: Infinity }} opacity={appeared ? 1 : 0} animation={{ animation: Animation.easeOut(0.24), value: appeared }}>
   <Button action={toggle} buttonStyle="plain" frame={{ maxWidth: Infinity }} accessibilityLabel="运行详情" accessibilityValue={expanded ? "已展开" : "已收起"}>
     <HStack spacing={8} frame={{ maxWidth: Infinity, height: actionMetrics.height }} contentShape="rect" foregroundStyle={theme.textSecondary}>
       <Image systemName="terminal" font={11} accessibilityHidden /><Text font={typography.utility}>运行详情</Text>
       <Text font={typography.micro} padding={{ leading: 4 }}>{String(lines.length).padStart(2, "0")}</Text><Spacer />
       <Image systemName="chevron.right" font={10} accessibilityHidden rotationEffect={{ degrees: visibleExpanded ? 90 : 0, anchor: "center" }} />
     </HStack>
   </Button>
   <VStack spacing={0} frame={{ maxWidth: Infinity, height: visibleExpanded ? contentHeight : 0, alignment: "top" }} clipped allowsHitTesting={visibleExpanded} accessibilityHidden={!visibleExpanded}>
     <VStack alignment="leading" spacing={7} padding={{ bottom: 14 }} frame={{ maxWidth: Infinity, alignment: "leading" }} fixedSize={{ horizontal: false, vertical: true }}
       background={<GeometryReader>{g => <ReportHeight height={g.size.height} onHeight={measureContent} />}</GeometryReader>}>
       {(lines.length ? lines : ["暂无运行记录"]).map((line, index) => {
         const entry = readLogLine(line)
         return <HStack key={index} alignment="top" spacing={9}>
           <Text font={typography.micro} foregroundStyle={theme.textSecondary} fixedSize>{entry.time}</Text>
           <Text font={{ name: "Menlo-Regular", size: 9 }} foregroundStyle={logColor(entry.message, theme)} frame={{ maxWidth: Infinity, alignment: "leading" }} textSelection>{entry.message}</Text>
         </HStack>
       })}
     </VStack>
   </VStack><PaperRule crease />
 </VStack>
}
