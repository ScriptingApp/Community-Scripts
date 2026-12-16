import type { AbortSignal } from "scripting"

export type LoopbackState = {
  status?: string
  ready?: boolean
  code?: string | number
  message?: string
}

let ready = false
const listeners = new Set<(available: boolean) => void>()

export const isLoopbackReady = () => ready
export const onLoopbackReadyChange = (listener: (available: boolean) => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
const reportLoopbackReady = (available: boolean) => {
  if (ready === available) return
  ready = available
  listeners.forEach(listener => listener(available))
}

export const attachRSDTunnel = async (signal: AbortSignal | undefined) => {
  let tunnel: VPNRSDTunnel | null | undefined
  try {
    tunnel = await VPN.localDevVPN?.attachRSDTunnel?.()
    return tunnel
  } finally {
    if (!signal?.aborted) reportLoopbackReady(!!tunnel)
  }
}

const callLoopback = (command: "ensureTunnel" | "status", signal: AbortSignal, timeout: number) => {
  signal.throwIfAborted()
  let onAbort: (() => void) | undefined
  return new Promise<LoopbackState | null>((resolve, reject) => {
    onAbort = () => reject(signal.reason)
    signal.addEventListener("abort", onAbort)
    void ScriptSession.call<LoopbackState | null>({
      name: "Loopback",
      message: { command },
      timeout,
    }).then(resolve, reject)
  }).finally(() => {
    if (onAbort) signal.removeEventListener("abort", onAbort)
  })
}

const observeLoopback = async (command: "status" | "ensureTunnel", signal: AbortSignal, timeout: number) => {
  try {
    const state = await callLoopback(command, signal, timeout)
    signal.throwIfAborted()
    const unavailable = command === "ensureTunnel" ? state?.ready !== true
      : state?.status !== "paired" && state?.status !== "tunnel_open"
    if (unavailable) reportLoopbackReady(false)
    return state
  } catch (error) {
    if (!signal.aborted) reportLoopbackReady(false)
    throw error
  }
}

export const readLoopbackStatus = (signal: AbortSignal) => observeLoopback("status", signal, 15_000)

export const ensureLoopbackTunnel = (signal: AbortSignal, timeout: number) => observeLoopback("ensureTunnel", signal, timeout)
