import { StartupReveal } from "../../../app/startup/context"
import { VStack, HStack, Image, Text } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../useRelay"
import { useCardPager } from "./useCardPager"
import { SegmentBar } from "./SegmentBar"
import { CardPager } from "./CardPager"
import { RunDetailsHost } from "./RunDetails"
import { useTheme } from "../../../theme"
import { useEntrance } from "../../../hooks/useEntrance"
import { PaperSurface } from "./PaperSurface"
export const RelayCard = ({ model, initialPage = 0, width, wide = false }: { model: RelayModel; initialPage?: number; width: number; wide?: boolean }): VirtualNode => {
 const pager = useCardPager(initialPage), theme = useTheme(), appeared = useEntrance()
 return <VStack alignment="leading" spacing={0} frame={{ width }}
   opacity={appeared ? 1 : 0} offset={{ x: 0, y: appeared ? 0 : 10 }}
   animation={{ animation: Animation.smooth({ duration: 0.56, extraBounce: 0 }).delay(0.14), value: appeared }}>
   <StartupReveal part="controls"><VStack spacing={0} padding={{ bottom: wide ? 20 : 16 }}><SegmentBar pager={pager} width={wide ? Math.min(250, width) : width} /></VStack></StartupReveal>
   <StartupReveal part="content"><VStack spacing={0} frame={{ maxWidth: Infinity }} background={<PaperSurface width={width} appeared={appeared} />}>
     <CardPager width={width} model={model} pager={pager} panelPadding={wide ? 28 : 20} wide={wide} />
   </VStack></StartupReveal>
   <StartupReveal part="details"><VStack spacing={0} padding={{ top: wide ? 20 : 16 }} frame={{ maxWidth: Infinity }}><RunDetailsHost key="run-details" logs={model.subscribeLogs ? "" : model.logs} subscribeLogs={model.subscribeLogs} expanded={model.details} /></VStack></StartupReveal>
   <StartupReveal part="footer"><HStack spacing={5} frame={{ maxWidth: Infinity }} foregroundStyle={theme.textSecondary} padding={{ top: 16 }}>
     <Image systemName="lock" font={9} accessibilityHidden /><Text font={{ name: "PingFangSC-Regular", size: wide ? 9 : 8 }}>配置与配对凭据仅保存在本机</Text>
   </HStack></StartupReveal>
 </VStack>
}
