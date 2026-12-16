import { useEffect, useRef, useState } from "scripting"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { animateState } from "../../../hooks/animateState"

// 绝对截止时间只更新消费它的叶组件，不把每秒 tick 广播给表单。
export const useLoginCountdown = (retryAt: number): number => {
  const remaining = (): number => Math.max(0, Math.ceil((retryAt - Date.now()) / 1000))
  const [seconds, setSeconds] = useState(remaining)
  const task = useRef<ReturnType<typeof setTimeout> | undefined>()
  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setInterval> | undefined
    const update = (): void => {
      clearTimeout(task.current)
      task.current = scheduleUI(() => {
        if (!alive) return
        const next = remaining()
        if (!next) clearInterval(timer)
        animateState(() => { if (alive) setSeconds(remaining()) })
      })
    }
    update()
    timer = retryAt > Date.now() ? setInterval(update, 1000) : undefined
    return () => { alive = false; clearInterval(timer); clearTimeout(task.current) }
  }, [retryAt])
  return seconds
}
