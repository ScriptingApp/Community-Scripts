import { CustomShape, Path2D, Rectangle, VStack, useEffect, useState } from "scripting"
import type { VirtualNode } from "scripting"
import type { CheckState } from "../useLoopbackState"
import { useTheme } from "../../../theme"

type SignalState = CheckState["state"]

const useSignalMotion = (connected: boolean) => {
 const [offset, setOffset] = useState(0)
 const [cross, setCross] = useState(!connected)
 useEffect(() => {
   let cancelled = false
   let timer: ReturnType<typeof setTimeout> | undefined
   let release: (() => void) | undefined
   // 不在原生回调或动画完成回调里同步重入界面更新。
   const animate = (animation: Animation, change: () => void): Promise<void> => new Promise(resolve => {
     release = resolve
     timer = setTimeout(() => Thread.runInMain(() => {
       if (cancelled) { resolve(); return }
       void withAnimation(animation, () => { if (!cancelled) change() }).then(resolve, resolve)
     }), 0)
   })
   const run = async (): Promise<void> => {
     await animate(Animation.easeOut(0.24), () => setOffset(0))
     if (cancelled) return
     await animate(Animation.easeOut(0.28), () => setCross(!connected))
     if (cancelled || !connected) return
     // 在中点完成变形，先走后半段，再交给原生循环走完整条线路。
     await animate(Animation.linear(1.5), () => setOffset(13.5))
     if (cancelled) return
     await animate(Animation.linear(0), () => setOffset(-13.5))
     if (cancelled) return
     timer = setTimeout(() => {
       if (cancelled) return
       // 原生负责重复，不再用 JS while 在每一轮往返写状态。
       void animate(Animation.linear(3).repeatForever(false), () => setOffset(13.5))
     }, 60)
   }
   void run()
   return () => { cancelled = true; if (timer !== undefined) clearTimeout(timer); release?.() }
 }, [connected])
 return { offset, cross }
}

export const PathSignal = ({ state }: { state: SignalState }): VirtualNode => {
 const theme = useTheme()
 const { offset, cross } = useSignalMotion(state === "ready")
 const settledColor = cross ? theme.statusDanger : theme.statusActive
 const color = state === "checking" ? theme.statusNeutral : settledColor
 // 延迟锚点尺寸变化时，轨道和标记作为同一几何整体移动。
 return <VStack spacing={0} frame={{ width: 3, height: 31 }} accessibilityHidden allowsHitTesting={false}>
   <Rectangle fill={theme.border} frame={{ width: 1, height: 31 }} overlay={
     <VStack spacing={0} frame={{ width: 9, height: 9 }} offset={{ x: 0, y: offset }}>
       <CustomShape drawingGroup value={cross ? 1 : 0} frame={{ width: 9, height: 9 }} fill="clear"
         stroke={{ shapeStyle: color, strokeStyle: { lineWidth: 1.6, lineCap: "round" } }}
         path={(value, rect) => new Path2D(path => {
           const extent = 0.5 + Math.min(1, Math.max(0, value)) * 2.4
           const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2
           path.move({ x: x - extent, y: y - extent }).addLine({ x: x + extent, y: y + extent })
           path.move({ x: x - extent, y: y + extent }).addLine({ x: x + extent, y: y - extent })
         })} />
     </VStack>
   } />
 </VStack>
}
