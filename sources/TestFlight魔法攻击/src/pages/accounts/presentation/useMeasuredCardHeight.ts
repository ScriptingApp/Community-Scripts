import { useEffect, useRef, useState } from "scripting"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { useStableAction } from "../../../hooks/useStableAction"
import { accountCardAnimation } from "../../../motion"

// 每张展开纸面拥有自己的测量状态；合并同轮测量，旧动画与卸载后回调失效。
export const useMeasuredCardHeight = (initial: number, tolerance = 0): [number, (height: number) => void] => {
  const [height, setHeight] = useState(initial)
  const measured = useRef(initial), alive = useRef(true), task = useRef<ReturnType<typeof setTimeout> | undefined>()
  const report = useStableAction((next: number): void => {
    if (!alive.current || next === measured.current || Math.abs(next - measured.current) < tolerance) return
    measured.current = next
    clearTimeout(task.current)
    task.current = scheduleUI(() => {
      if (alive.current) void withAnimation(accountCardAnimation(), () => {
        if (alive.current && measured.current === next) setHeight(next)
      })
    })
  })
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; clearTimeout(task.current) }
  }, [])
  return [height, report]
}
