import type { AbortSignal } from "scripting"

export const awaitWithAbort = async <Value,>(operation: Promise<Value>, signal: AbortSignal | undefined, fallback: () => Error) => {
  if (!signal) return operation
  let cancel: () => void
  const aborted = new Promise<never>((_, reject) => {
    cancel = () => reject(signal.reason ?? fallback())
    signal.addEventListener("abort", cancel)
    if (signal.aborted) cancel()
  })
  return Promise.race([operation, aborted]).finally(() => signal.removeEventListener("abort", cancel))
}
