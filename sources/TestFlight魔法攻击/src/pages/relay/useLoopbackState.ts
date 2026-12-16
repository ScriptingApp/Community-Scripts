import { useMemo } from "scripting"
import type { LoopbackResult } from "../../rsd/loopback"
import { selectStateSource, type StateSource } from "../../shared/EventBus"
import { useBusState } from "../../hooks/useBusState"

export type CheckState = Omit<LoopbackResult, "state"> & { state: LoopbackResult["state"] | "checking" }
export type LoopbackMonitor = { status: StateSource<CheckState>; refresh: () => Promise<void> }
const phase = (value: CheckState): CheckState["state"] => value.state
const ready = (value: CheckState): boolean => value.state === "ready"
const latency = (value: CheckState): number | undefined => value.latencyMs
const message = (value: CheckState): string => value.message
const useLoopbackValue = <T,>(monitor: LoopbackMonitor, select: (value: CheckState) => T): T => {
  const source = useMemo(() => selectStateSource(monitor.status, select), [monitor, select])
  const animate = useMemo(() => (change: () => void): void => {
    void withAnimation(monitor.status.read().state === "checking" ? Animation.easeOut(0.16) : Animation.smooth({ duration: 0.28 }), change)
  }, [monitor])
  return useBusState(source, animate)
}
export const useLoopbackPhase = (monitor: LoopbackMonitor): CheckState["state"] => useLoopbackValue(monitor, phase)
export const useLoopbackReady = (monitor: LoopbackMonitor): boolean => useLoopbackValue(monitor, ready)
export const useLoopbackLatency = (monitor: LoopbackMonitor): number | undefined => useLoopbackValue(monitor, latency)
export const useLoopbackMessage = (monitor: LoopbackMonitor): string => useLoopbackValue(monitor, message)
