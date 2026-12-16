import { RoundedRectangle, ZStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../../theme"

// 材质层放在切页容器外，任务变化不会重置纸张叠层。
export const PaperSurface = ({ width, appeared }: { width: number; appeared: boolean }): VirtualNode => {
 const theme = useTheme()
 return <ZStack allowsHitTesting={false} accessibilityHidden>
   <RoundedRectangle cornerRadius={17} fill={theme.surfaceRecessed} frame={{ width: width - 12 }} offset={{ x: 0, y: appeared ? 4 : 0 }}
     rotationEffect={{ degrees: appeared ? 0 : -0.6, anchor: "top" }}
     animation={{ animation: Animation.smooth({ duration: 0.7, extraBounce: 0 }).delay(0.18), value: appeared }} />
   <RoundedRectangle cornerRadius={19} fill={theme.surface}
     shadow={{ color: theme.surfaceShadow, radius: 9, x: 0, y: 5 }}
     stroke={{ shapeStyle: { stops: [
       { color: theme.surfaceHighlight, location: 0 },
       { color: theme.border, location: 0.38 },
       { color: theme.border, location: 1 },
     ], startPoint: "topLeading", endPoint: "bottomTrailing" }, strokeStyle: { lineWidth: 1 } }} />
 </ZStack>
}
