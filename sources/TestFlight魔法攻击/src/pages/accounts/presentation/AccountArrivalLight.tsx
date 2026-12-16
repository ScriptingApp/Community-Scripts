import { Rectangle, RoundedRectangle, ZStack, useEffect, useRef, useState } from "scripting"
import type { ShapeStyle, VirtualNode } from "scripting"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { useStableAction } from "../../../hooks/useStableAction"
import { useBusState } from "../../../hooks/useBusState"
import type { StateSource } from "../../../shared/EventBus"
import { accountArrivalSweepAnimation } from "../../../motion"
import { useTheme } from "../../../theme"

export type ArrivalLightFinish = (succeeded: boolean) => Promise<void>
const commit = (change: () => void): void => change()

// 光效只在这张新卡片内部更新；原生旋转/位移插值，不向列表发送逐帧状态。
export const AccountArrivalLight = ({ prepared, source, width, height, bindFinish }: { prepared: boolean; source: StateSource<boolean>; width: number; height: number; bindFinish: (finish: ArrivalLightFinish) => () => void }): VirtualNode => {
  const active = useBusState(source, commit)
  const theme = useTheme(), [loading, setLoading] = useState(true), [sweep, setSweep] = useState<"idle" | "moving" | "done">("idle")
  const sweeping = sweep !== "idle"
  const alive = useRef(true), pending = useRef<() => void>(), task = useRef<ReturnType<typeof setTimeout>>()
  const finish = useStableAction((succeeded: boolean): Promise<void> => new Promise(resolve => {
    if (!alive.current) { resolve(); return }
    pending.current = resolve
    task.current = scheduleUI(() => {
      if (!alive.current) { resolve(); return }
      const done = (): void => { if (alive.current && succeeded) setSweep("done"); pending.current = undefined; resolve() }
      if (!succeeded) { setLoading(false); done(); return }
      void withAnimation(accountArrivalSweepAnimation(), "removed", () => {
        setLoading(false); setSweep("moving")
      }).then(done, done)
    })
  }))
  useEffect(() => bindFinish(finish), [bindFinish, finish])
  useEffect(() => () => { alive.current = false; clearTimeout(task.current); pending.current?.() }, [])
  const paper = theme.accountPaperLight
  const band = paper ? width * 112 / 345 : Math.max(34, width * 0.22)
  const bandHeight = paper ? height * 300 / 148 : height * 2.5
  // 宽幅斜光的完整包围盒移出圆角纸面后才交还列表，避免边缘残影。
  const tilt = Math.PI / 15
  const travel = width / 2 + band / 2 * Math.cos(tilt) + bandHeight / 2 * Math.sin(tilt) + 12
  // Keep the light above the paper surface but below no business layer: it is a
  // decoration leaf, and its transparent gradient keeps text readable while
  // allowing the sweep to remain visible in the real morph surface.
  return <ZStack zIndex={0} frame={{ width, height }} clipShape={{ type: "rect", cornerRadius: 24 }} allowsHitTesting={false} accessibilityHidden>
      <ZStack key="loading" transition={Transition.identity()} frame={{width,height}} opacity={active && loading ? 1 : 0}
        animation={{ animation: Animation.easeOut(0.12), value: active && loading }}>
        {prepared ? <ArrivalLoadingRing width={width} height={height} /> : null}
      </ZStack>
      {/* Web A 的同宽双层反射提前放在卡外；只位移，不重新创建材料。 */}
      {paper ? sweep === "done" ? null : <ZStack key="sweep" transition={Transition.identity()}
        frame={{ width, height }}>
        <ZStack frame={{ width: band, height: bandHeight }} offset={{ x: sweeping ? travel : -travel, y: 0 }}>
          <Rectangle fill={{ stops: paper.band, startPoint: "leading", endPoint: "trailing" }}
            frame={{ width: band, height: bandHeight }} rotationEffect={-12} blur={{ radius: 4, opaque: false }} />
          <Rectangle fill={{ stops: paper.core, startPoint: "leading", endPoint: "trailing" }}
            frame={{ width: band, height: bandHeight }} rotationEffect={-12}
            blur={{ radius: 1, opaque: false }} />
        </ZStack>
      </ZStack>
        : <Rectangle key="sweep" transition={Transition.identity()} fill={{ stops: [
          { color: "clear", location: 0 }, { color: theme.textAccent, location: 0.36 },
          { color: theme.surfaceHighlight, location: 0.53 }, { color: theme.surfaceHighlight, location: 0.6 },
          { color: "clear", location: 1 },
        ], startPoint: "leading", endPoint: "trailing" }}
          frame={{ width: band, height: height * 2.5 }} rotationEffect={-18}
          offset={{ x: sweeping ? width * 0.8 : -width * 0.8, y: 0 }} opacity={0.82} />}
    </ZStack>
}

const ArrivalLoadingRing = ({ width, height }: { width: number; height: number }): VirtualNode => {
  const theme = useTheme(), [moving, setMoving] = useState(false), side = Math.hypot(width, height) + 8
  useEffect(() => { const task = scheduleUI(() => setMoving(true)); return () => clearTimeout(task) }, [])
  const ring: ShapeStyle = { stops: theme.accountPaperLight?.ring ?? [
    { color: "clear", location: 0 }, { color: theme.textAccent, location: 0.28 },
    { color: theme.surfaceHighlight, location: 0.48 }, { color: theme.textAccent, location: 0.7 },
    { color: "clear", location: 1 },
  ], center: "center" as const, startAngle: { type: "degrees" as const, value: 0 }, endAngle: { type: "degrees" as const, value: 360 } }
  return <ZStack frame={{ width, height }} transition={Transition.identity()}
    mask={<RoundedRectangle cornerRadius={22} stroke={{ shapeStyle: "white", strokeStyle: { lineWidth: 2.5 } }} frame={{width:width-3,height:height-3}} />}>
    <Rectangle fill={ring} frame={{ width: side, height: side }}
      rotationEffect={moving ? 360 : 0}
      animation={{ animation: Animation.linear(2.2).repeatForever(false), value: moving }} />
  </ZStack>
}
