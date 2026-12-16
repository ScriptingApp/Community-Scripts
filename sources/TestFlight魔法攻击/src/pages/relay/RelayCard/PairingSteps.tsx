import { VStack, HStack, ZStack, Circle, Rectangle, Text, GeometryReader } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../../theme"
const steps = [ { title: "打开系统设置", detail: "隐私与安全性 → 开发者" }, { title: "选择 TestFlight Relay", detail: "确认配对后返回，无需输入配对码。" } ]
export const PairingSteps = ({ wide = false }: { wide?: boolean }): VirtualNode => {
 const theme = useTheme(), size = 21, gap = 20, top = 1.5
 return <VStack alignment="leading" spacing={gap}>
   {steps.map((step, i) => <HStack key={step.title} alignment="top" spacing={11} frame={{ maxWidth: Infinity, alignment: "leading" }}
     background={<GeometryReader>{g => i === 0 ? <Rectangle fill={theme.border} frame={{ width: 1, height: Math.max(0, g.size.height + gap - size - 6) }} offset={{ x: 10, y: size + top + 3 }} accessibilityHidden /> : <Rectangle fill="clear" />}</GeometryReader>}>
     <ZStack frame={{ width: size, height: size }} offset={{ x: 0, y: top }} accessibilityHidden>
       <Circle fill={theme.surface} stroke={{ shapeStyle: theme.accent, strokeStyle: { lineWidth: 0.5 } }} />
       <Text font={{ name: "Menlo-Regular", size: 10 }} foregroundStyle={theme.accent}>{i + 1}</Text>
     </ZStack>
     <VStack alignment="leading" spacing={5}>
       <Text font={{ name: "PingFangSC-Regular", size: wide ? 13 : 12 }} frame={{ minHeight: 21 }} accessibilityLabel={`第${i + 1}步，${step.title}`}>{step.title}</Text>
       <Text font={{ name: "PingFangSC-Regular", size: wide ? 11 : 10 }} foregroundStyle={theme.textSecondary} lineSpacing={3}>{step.detail}</Text>
     </VStack>
   </HStack>)}
 </VStack>
}
