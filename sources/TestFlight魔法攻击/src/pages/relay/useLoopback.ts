import { useEffect, useRef, useState } from "scripting"
import { createLoopbackProbe } from "../../rsd/loopback"

import { createStateSource } from "../../shared/EventBus"
import type { CheckState, LoopbackMonitor } from "./useLoopbackState"

type PendingCheck = {
  probe: ReturnType<typeof createLoopbackProbe>
  timer?: ReturnType<typeof setTimeout>
  release?: () => void
}
export const useLoopback = (): LoopbackMonitor => {
  const [status] = useState(() => createStateSource<CheckState>({ state: "checking", message: "正在检测回环地址响应", checkedAt: 0 }))
  const active = useRef(true)
  const generation = useRef(0)
  const pending = useRef<PendingCheck | null>(null)
  const cancel = (): void => {
    generation.current++
    const check = pending.current
    pending.current = null
    check?.probe.cancel()
    if (check?.timer !== undefined) clearTimeout(check.timer)
    check?.release?.()
  }
  const refresh = async (): Promise<void> => {
    if (!active.current || pending.current) return
    const began = Date.now()
    const current = ++generation.current
    const valid = (): boolean => active.current && generation.current === current
    const check: PendingCheck = { probe: createLoopbackProbe() }
    pending.current = check
    status.write({ state: "checking", message: "正在检测回环地址响应", checkedAt: 0 })
    try {
      const value = await check.probe.result
      // 仅延长校验状态的展示时间，不改变实际延迟读数和探测结果。
      const remaining = Math.max(0, 700 - (Date.now() - began))
      if (valid() && value.state !== "cancelled" && remaining > 0) {
        await new Promise<void>(resolve => {
          check.release = resolve
          check.timer = setTimeout(resolve, remaining)
        })
      }
      if (!valid() || value.state === "cancelled") return
      status.write(value)
    } finally {
      if (check.timer !== undefined) clearTimeout(check.timer)
      if (pending.current === check) pending.current = null
    }
  }
  useEffect(() => {
    active.current = true
    void refresh()
    return () => {
      active.current = false
      cancel()
    }
  }, [])
  const [monitor] = useState(() => ({ status, refresh }))
  return monitor
}
