import { StartupLandmark, StartupReveal } from "../../../app/startup/context"
import { WorkspaceRegion } from "../../../app/navigation/WorkspaceRegion"
import { VStack, ScrollView, Text, Spacer } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../useRelay"
import { PaperBrand, PaperKicker, PaperRule } from "../../../PaperElements"
import { ConnectionRoute } from "../ConnectionStatus/ConnectionRoute"
import { LoopbackStatus } from "../ConnectionStatus/LoopbackStatus"
import { useTheme } from "../../../theme"
import { WorkspaceNav } from "../../../app/navigation/WorkspaceNav"
import type { WorkspaceNavigation } from "../../../app/navigation/workspaceRoute"
import { useLoopbackPhase, type LoopbackMonitor } from "../useLoopbackState"
import { typography } from "../../../typography"

export const IPadSidebar = ({ model, width: leftWidth, inset, navigation }: { model: RelayModel; width: number; inset: number; navigation?: WorkspaceNavigation }): VirtualNode => {
 const theme = useTheme()
 const sidebarTrailing = inset - 2
 // 侧栏使用独立视口，不受工作台内容高度变化影响。
 const content = <VStack alignment="leading" spacing={0} padding={{ leading: inset, trailing: sidebarTrailing, top: 32, bottom: 28 }}
           frame={{ width: leftWidth, minHeight: 0, maxHeight: Infinity, alignment: "topLeading" }}
           background={{ style: { colors: [theme.sidebarGradientStart, theme.background], startPoint: "topLeading", endPoint: "bottomTrailing" }, shape: "rect" }}
           overlay={{ alignment: "trailing", content: <StartupLandmark name="sidebar"><PaperRule crease vertical /></StartupLandmark> }}>
           <ScrollView frame={{ minHeight: 0, maxHeight: Infinity }} clipped>
           <VStack alignment="leading" spacing={0} frame={{ maxWidth: Infinity }}>
           {navigation ? <VStack alignment="leading" spacing={27}><PaperBrand wide /><StartupReveal part="sidebarNavigation"><WorkspaceNav {...navigation} width={leftWidth - inset - sidebarTrailing} /></StartupReveal></VStack> : <PaperBrand wide />}
           <StartupReveal part="intro"><VStack alignment="leading" spacing={10} padding={{ top: 35 }}>
             <PaperKicker>A SMALL BRIDGE.</PaperKicker>
             <ConnectionHeading loopback={model.loopback} />
             <Text font={typography.body} foregroundStyle={theme.textSecondary} lineSpacing={5}>{model.hasPairing ? "设备已建立信任，\n可以继续下一次测试。" : "你的设备与中转服务之间，\n只差一次信任。"}</Text>
           </VStack></StartupReveal>
           <StartupReveal part="content"><ConnectionRoute model={model} /></StartupReveal>
           <StartupReveal part="details"><LoopbackStatus model={model} width={leftWidth - inset - sidebarTrailing} compact={false} /></StartupReveal>
           </VStack></ScrollView>
           <Spacer minLength={27} />
           <StartupReveal part="sidebarFooter"><VStack alignment="leading" spacing={8} foregroundStyle={theme.textSecondary}>
             <Text font={{ name: "Menlo-Regular", size: 7 }} kerning={1}>No. 001 / PERSONAL RELAY</Text>
             <Text font={typography.caption} kerning={1}>小小的桥，让测试继续。</Text>
           </VStack></StartupReveal>
         </VStack>
 return navigation ? <WorkspaceRegion navigation={navigation} section="relay" width={leftWidth}>{content}</WorkspaceRegion> : content
}

const ConnectionHeading = ({ loopback }: { loopback: LoopbackMonitor }): VirtualNode => {
 const state = useLoopbackPhase(loopback)
 return <Text font={typography.intro} kerning={1} accessibilityAddTraits="isHeader">{state === "ready" ? "连接已就绪。" : state === "checking" ? "正在检查连接。" : "等待通道就绪。"}</Text>
}
