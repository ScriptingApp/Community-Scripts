import { Rectangle } from "scripting"
import type { Color, VirtualNode } from "scripting"
export type PaperCrease = { depth: number; shadow: Color; highlight: Color; edge?: Color; profile: readonly [number, number, number] }
export type PaperDividerProps = { axis?: "horizontal" | "vertical"; color?: Color; crease?: PaperCrease }
// Decorative relief overflows a 1pt layout slot; no theme or input state.
export const PaperDivider = ({ axis = "horizontal", color = "#808080", crease }: PaperDividerProps = {}): VirtualNode => {
 const vertical = axis === "vertical"
 const frame = vertical ? { width: 1 } : { height: 1 }
 if (!crease) return <Rectangle fill={color} frame={frame} accessibilityHidden allowsHitTesting={false} />
 const reliefFrame = vertical ? { width: crease.depth } : { height: crease.depth }
 const startPoint = vertical ? "leading" : "top", endPoint = vertical ? "trailing" : "bottom"
 // 横线为上暗下亮，竖线为左暗右亮，共用同一折点轮廓。
 if (crease.edge) {
   const [shoulder, shadowEnd, reflection] = crease.profile
   return <Rectangle fill="clear" frame={frame} accessibilityHidden allowsHitTesting={false}
     overlay={<Rectangle fill={{ stops: [
       { color: "clear", location: 0 },
       { color: "clear", location: 0.12 },
       { color: crease.shadow, location: shoulder },
       { color: crease.edge, location: shadowEnd - 0.04 },
       { color: crease.edge, location: shadowEnd },
       { color: crease.highlight, location: reflection - 0.03 },
       { color: crease.highlight, location: reflection + 0.04 },
       { color: "clear", location: 0.95 },
       { color: "clear", location: 1 },
     ], startPoint, endPoint }} frame={reliefFrame} allowsHitTesting={false} />} />
 }
 // 保留原来的 1pt 占位，柔暗上沿与下沿反光共同形成内凹纸痕。
 return <Rectangle fill="clear" frame={frame} accessibilityHidden allowsHitTesting={false}
   overlay={<Rectangle fill={{ stops: [
     { color: "clear", location: 0 },
     { color: crease.shadow, location: crease.profile[0] },
     { color: crease.shadow, location: crease.profile[1] },
     { color: crease.highlight, location: crease.profile[2] },
     { color: "clear", location: 1 },
   ], startPoint, endPoint }} frame={reliefFrame} allowsHitTesting={false} />} />
}