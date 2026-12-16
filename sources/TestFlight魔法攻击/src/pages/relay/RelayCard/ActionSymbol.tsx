import { CustomShape, Image, Path2D } from "scripting"
import type { Color, VirtualNode } from "scripting"

export const ActionSymbol = ({ symbol, color }: { symbol: string; color: Color }): VirtualNode => {
 if (symbol !== "arrow.up.right" && symbol !== "stop.fill") return <Image systemName={symbol} font={15} foregroundStyle={color} accessibilityHidden />
 const stopped = symbol === "stop.fill"
 return <CustomShape value={stopped ? 1 : 0} frame={{ width: 15, height: 15 }} fill="clear"
   accessibilityHidden allowsHitTesting={false}
   stroke={{ shapeStyle: color, strokeStyle: { lineWidth: 1.5, lineCap: "round", lineJoin: "round" } }}
   animation={{ animation: Animation.smooth({ duration: 0.28, extraBounce: 0 }), value: stopped }}
   path={(value, rect) => new Path2D(path => {
     const t = Math.min(1, Math.max(0, value))
     const point = (x: number, y: number, endX: number, endY: number) => ({
       x: rect.x + (x + (endX - x) * t) / 15 * rect.width,
       y: rect.y + (y + (endY - y) * t) / 15 * rect.height,
     })
     // 变形过程中，两种轮廓始终保持为两条各含三个顶点的路径。
     path.move(point(3, 12, 3.5, 3.5)).addLine(point(7.5, 7.5, 3.5, 11.5)).addLine(point(12, 3, 11.5, 11.5))
     path.move(point(4, 3, 3.5, 3.5)).addLine(point(12, 3, 11.5, 3.5)).addLine(point(12, 11, 11.5, 11.5))
   })} />
}
