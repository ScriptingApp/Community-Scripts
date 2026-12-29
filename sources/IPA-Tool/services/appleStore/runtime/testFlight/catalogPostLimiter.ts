import type { AbortSignal } from "scripting"
import { HTTPError } from "../request"
import { tr } from "../../../../localization"

// One FIFO for every catalog load in this runtime, regardless of account/environment.
const maxPosts = 10
let active = 0
type Waiter = { grant: () => void }
const waiting: Waiter[] = []
let pausedUntil = 0
let wake: ReturnType<typeof setTimeout> | undefined

const drain = () => {
  if (wake !== undefined) clearTimeout(wake)
  wake = undefined
  if (!waiting.length) return
  const remaining = pausedUntil - Date.now()
  if (remaining > 0) {
    // Chunk long dates instead of overflowing the timer's signed 32-bit delay.
    wake = setTimeout(drain, Math.min(remaining, 2_147_483_647))
    return
  }
  while (active < maxPosts && waiting.length) waiting.shift()!.grant()
}

const pauseForRetryAfter = (value?: string | null) => {
  if (!value?.trim()) return
  const header = value.trim()
  const now = Date.now()
  const until = /^\d+$/.test(header) ? now + Number(header) * 1000
    : /^[A-Za-z]{3,9},?\s/.test(header) ? Date.parse(header) : NaN
  if (!Number.isFinite(until) || until <= now || until <= pausedUntil) return
  pausedUntil = until
  drain()
}

const acquire = (signal?: AbortSignal): Promise<() => void> => {
  signal?.throwIfAborted()
  return new Promise((resolve, reject) => {
    const cancel = () => {
      const index = waiting.indexOf(waiter)
      if (index < 0) return
      waiting.splice(index, 1)
      signal?.removeEventListener("abort", cancel)
      reject(signal?.reason ?? new Error(tr("TestFlight 目录请求已取消")))
      drain()
    }
    const waiter: Waiter = { grant: () => {
      signal?.removeEventListener("abort", cancel)
      active++
      let released = false
      resolve(() => {
        if (released) return
        released = true
        active--
        drain()
      })
    } }
    waiting.push(waiter)
    signal?.addEventListener("abort", cancel)
    if (signal?.aborted) cancel()
    drain()
  })
}

export const withCatalogPostSlot = async <Value,>(
  operation: () => Promise<Value>, signal?: AbortSignal, onFailure?: (error: unknown) => void,
): Promise<Value> => {
  const release = await acquire(signal)
  try {
    signal?.throwIfAborted()
    // Do not release an active slot until the underlying operation has settled,
    // even when its signal has been aborted.
    return await operation()
  } catch (error) {
    // Establish the global pause BEFORE releasing this slot to another load.
    if (error instanceof HTTPError && error.status === 429) pauseForRetryAfter(error.retryAfter)
    // Cancel sibling work after establishing the pause, but before releasing the slot.
    onFailure?.(error)
    throw error
  } finally {
    release()
  }
}
