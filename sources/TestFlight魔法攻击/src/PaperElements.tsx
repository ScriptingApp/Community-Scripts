import { StartupLandmark, StartupReveal, useStartup } from "./app/startup/context"
import { StartupWordmark, wordmarkSize } from "./app/startup/Wordmark"
import { PaperDivider } from "./components/PaperDivider"
import { Text, HStack, VStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "./theme"
import { typography } from "./typography"
import { useEntrance } from "./hooks/useEntrance"
// Theme remains here; the divider only knows its relief palette.
export const PaperRule = ({ crease = false, vertical = false }: { crease?: boolean; vertical?: boolean } = {}): VirtualNode => {
 const theme = useTheme()
 return <PaperDivider axis={vertical ? "vertical" : "horizontal"} color={theme.border} crease={crease ? {
   depth: theme.paperCreaseDepth, shadow: theme.paperCreaseShadow, highlight: theme.paperCreaseHighlight,
   edge: theme.paperCreaseEdge, profile: theme.paperCreaseProfile,
 } : undefined}/>
}
export const PaperKicker = ({ children }: { children: string }): VirtualNode => <Text font={typography.micro} kerning={1.5} foregroundStyle={useTheme().textSecondary}>{children}</Text>
export const PaperBrand = ({ wide, title = "Relay", subtitle = "让每一次测试，顺畅抵达。" }: { wide: boolean; title?: string; subtitle?: string }): VirtualNode => {
 const theme = useTheme(), appeared = useEntrance(), startup = useStartup()
 const caption = <Text font={typography.caption} kerning={wide ? 2 : 1.5} foregroundStyle={theme.textSecondary}
     opacity={startup || appeared ? 1 : 0} offset={{ x: startup || appeared ? 0 : -4, y: 0 }}
     animation={startup ? undefined : { animation: Animation.easeOut(0.42).delay(0.18), value: appeared }}>{subtitle}</Text>
 return <VStack alignment="leading" spacing={8}>
   {startup && title === "Relay" ? <StartupLandmark name="brand"><StartupWordmark width={wordmarkSize(wide).width}/></StartupLandmark> : <HStack alignment="firstTextBaseline" spacing={5}>
     <Text lineLimit={title === "Relay" ? undefined : 1} minScaleFactor={title === "Relay" ? undefined : 0.8} font={wide ? typography.wordmark : typography.wordmarkCompact} kerning={wide ? -5 : -4} accessibilityAddTraits="isHeader"
       opacity={appeared ? 1 : 0} offset={{ x: 0, y: appeared ? 0 : 14 }}
       animation={{ animation: Animation.smooth({ duration: 0.68, extraBounce: 0 }), value: appeared }}>{title}</Text>
     <Text font={{ name: "Baskerville-Italic", size: wide ? 48 : 40 }} foregroundStyle={theme.accent}
       opacity={appeared ? 1 : 0} offset={{ x: 0, y: appeared ? 0 : -8 }} scaleEffect={{ x: appeared ? 1 : 0.65, y: appeared ? 1 : 0.65, anchor: "bottom" }}
       animation={{ animation: Animation.spring({ duration: 0.56, bounce: 0.12 }).delay(0.12), value: appeared }}>.</Text>
   </HStack>}
   {startup ? <StartupReveal part="subtitle">{caption}</StartupReveal> : caption}
 </VStack>
}
