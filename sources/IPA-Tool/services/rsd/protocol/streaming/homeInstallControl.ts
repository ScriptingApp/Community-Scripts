import { AbortController, type AbortSignal } from "scripting"
import type { RSDConnection } from "../../transport/connection"
import { checkIn } from "../wire/plist"

const controlMessage = /(?:^|\s)installcoordinationd(?:\{[^}\r\n]*\})?\[\d+\][^:\r\n]*:\s+-\[IXSClientConnection _remote_setIsPaused:forCoordinatorForAppWithIdentity:completion:\]: Setting isPaused to ([YN]) for \[([^/\r\n]+)\/[^\r\n]*\] requested by SpringBoard \(pid \d+\)\s*$/

export const createHomeInstallControl = (bundleId: string, onPauseChanged?: (paused: boolean) => void) => {
  const controller = new AbortController()
  const { signal } = controller
  let paused = false
  let changed = Promise.withResolvers<void>()
  const wake = () => {
    changed.resolve()
    changed = Promise.withResolvers<void>()
  }
  const receive = (line: string) => {
    const match = controlMessage.exec(line)
    if (!match || match[2] !== bundleId || paused === (match[1] === "Y")) return
    paused = match[1] === "Y"
    wake()
    onPauseChanged?.(paused)
  }
  return {
    signal,
    receive,
    isPaused: () => paused,
    fail: (cause: unknown) => {
      controller.abort(cause ?? new Error("IC_HOME_CONTROL_LOST"))
      wake()
    },
    waitForResume: async (beforeWrite?: (signal: AbortSignal) => Promise<void>) => {
      for (;;) {
        if (signal.aborted) throw signal.reason
        if (paused) {
          await changed.promise
          continue
        }
        try {
          if (beforeWrite) await beforeWrite(signal)
        } finally {
          if (signal.aborted) throw signal.reason
        }
        if (!paused) return
      }
    },
  }
}

export const openHomeInstallEvents = async (
  socket: RSDConnection, signal: AbortSignal, receive: (line: string) => void, fail: (error: unknown) => void,
) => {
  let closing: Promise<void> | undefined
  const close = () => {
    if (closing) return closing
    signal.removeEventListener("abort", abort)
    return closing = socket.close().catch(() => {})
  }
  const abort = () => { void close() }
  signal.addEventListener("abort", abort)
  try {
    await checkIn(socket, signal, 5000)
    void (async () => {
      const decoder = new TextDecoder()
      let tail = ""
      for (;;) {
        const chunk = await socket.read(16_384)
        if (!chunk?.length) throw new Error("IC_HOME_CONTROL_LOST")
        const lines = (tail + decoder.decode(chunk)).split("\0")
        tail = lines.pop()?.slice(-4096) ?? ""
        for (const line of lines) if (line.includes("Setting isPaused to ")) receive(line)
      }
    })().catch(error => { fail(error); void close() })
    return close
  } catch (error) {
    await close()
    throw error
  }
}
