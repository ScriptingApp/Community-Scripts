import { AbortController, type AbortSignal } from "scripting"
import { createHomeInstallControl, openHomeInstallEvents } from "../protocol/streaming/homeInstallControl"
import type { RSDConnection } from "../transport/connection"

export const createHomeInstallRelay = (connect: (signal: AbortSignal) => Promise<RSDConnection>) => {
  const start = () => {
    const controller = new AbortController()
    const controls = new Set<ReturnType<typeof createHomeInstallControl>>()
    let closing: Promise<void> | undefined
    const opened = (async () => {
      const socket = await connect(controller.signal)
      return openHomeInstallEvents(socket, controller.signal,
        line => controls.forEach(control => control.receive(line)),
        error => {
          controls.forEach(control => control.fail(error))
          void close()
        })
    })()
    const close = () => {
      if (closing) return closing
      controller.abort()
      return closing = opened.then(stop => stop(), () => {})
    }
    return { controls, opened, close, get closing() { return closing } }
  }
  let active: ReturnType<typeof start> | undefined
  return async (bundleId: string, signal: AbortSignal, onPauseChanged?: (paused: boolean) => void) => {
    while (active?.closing) {
      const previous = active
      await previous.closing
      if (active === previous) active = undefined
    }
    signal.throwIfAborted()
    const relay = active ??= start()
    const control = createHomeInstallControl(bundleId, onPauseChanged)
    relay.controls.add(control)
    const close = async () => {
      control.fail(signal.reason ?? new Error("IC_HOME_CONTROL_LOST"))
      signal.removeEventListener("abort", abort)
      if (!relay.controls.delete(control) || relay.controls.size) return
      await relay.close()
      if (active === relay) active = undefined
    }
    const abort = () => { void close() }
    signal.addEventListener("abort", abort)
    try {
      await relay.opened
      signal.throwIfAborted()
      return { signal: control.signal, waitForResume: control.waitForResume, isPaused: control.isPaused, close }
    } catch (error) {
      await close()
      throw error
    }
  }
}
