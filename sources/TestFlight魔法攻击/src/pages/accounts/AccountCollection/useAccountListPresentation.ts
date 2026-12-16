import { useEffect, useRef, useState } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import { useStableAction } from "../../../hooks/useStableAction"
import { animateState } from "../../../hooks/animateState"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { selectStateSource, type StateSource } from "../../../shared/EventBus"

// 登录与刷新只写条目；集合在新卡片落位时才一次交接。reveal 由插入动画的同一事务调用。
export const useAccountListPresentation = (model: AccountsModel, holdingSource?: StateSource<boolean>) => {
  const [source] = useState(() => selectStateSource(model.list,
    ({ entries, hasLoaded, error }) => ({ entries, hasLoaded, error }),
    (a, b) => a.entries === b.entries && a.hasLoaded === b.hasLoaded && a.error === b.error))
  const [snapshot, setSnapshot] = useState(source.read)
  const current = useRef(snapshot), alive = useRef(true)
  const reveal = useStableAction((): void => {
    if (!alive.current) return
    const next = source.read()
    if (current.current === next) return
    current.current = next
    setSnapshot(next)
  })
  useEffect(() => {
    alive.current = true
    let task: ReturnType<typeof setTimeout> | undefined
    const notify = (): void => {
      clearTimeout(task)
      task = scheduleUI(() => {
        if (!alive.current || holdingSource?.read() || current.current === source.read()) return
        animateState(reveal)
      })
    }
    const stops = [source.subscribe(notify), holdingSource?.subscribe(notify)]
    notify()
    return () => { alive.current = false; stops.forEach(stop => stop?.()); clearTimeout(task) }
  }, [source, holdingSource, reveal])
  return { ...snapshot, reveal }
}
