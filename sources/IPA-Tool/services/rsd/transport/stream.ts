import type { AbortSignal } from "scripting"
import type { RSDConnection } from "./connection"

export const bounded = <Result,>(task: Promise<Result>, timeout: number | undefined, signal?: AbortSignal): Promise<Result> =>
  new Promise((resolve, reject) => {
    const finish = () => {
      if (timer !== undefined) clearTimeout(timer)
      signal?.removeEventListener("abort", abort)
    }
    const fail = (error: unknown) => {
      finish()
      reject(error)
    }
    const abort = () => fail(signal?.reason ?? new Error("RSD_TRANSPORT_ABORTED"))
    const timer = timeout === undefined ? undefined : setTimeout(() => fail(new Error("RSD_TRANSPORT_TIMEOUT")), timeout)
    signal?.addEventListener("abort", abort)
    if (signal?.aborted) abort()
    void task.then(value => {
      finish()
      resolve(value)
    }, fail)
  })

export const readExact = async (connection: RSDConnection, length: number) => {
  const bytes = new Uint8Array(length)
  for (let offset = 0; offset < length;) {
    const chunk = await connection.read(length - offset)
    if (!chunk?.length || chunk.length > length - offset) throw new Error("RSD_TRANSPORT_EOF")
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return bytes
}
