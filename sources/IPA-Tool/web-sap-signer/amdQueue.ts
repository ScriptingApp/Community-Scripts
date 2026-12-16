import type { AbortSignal } from "scripting"

type WorkerRuntime = {
  readonly usable: boolean
  close(): void | Promise<void>
}

type Job = () => Promise<void>

export const createAmdQueue = <Runtime extends WorkerRuntime,>(idleMs = 15_000) => {
  const jobs = new Set<Job>()
  let draining = false
  let current: { key: string; ready: Promise<Runtime> } | undefined
  let closing: Promise<void> | undefined
  let idle: ReturnType<typeof setTimeout> | undefined

  const cancelIdle = () => {
    if (idle !== undefined) clearTimeout(idle)
    idle = undefined
  }

  const closeWorker = () => {
    if (closing) return closing
    const worker = current
    if (!worker) return
    current = undefined
    closing = worker.ready.then(runtime => runtime.close(), () => undefined)
      .finally(() => { closing = undefined })
    return closing
  }

  const armIdle = () => {
    if (jobs.size || !current || idle !== undefined) return
    const worker = current
    const timer = setTimeout(() => {
      if (idle !== timer) return
      idle = undefined
      if (!jobs.size && current === worker) void closeWorker()?.catch(() => undefined)
    }, idleMs)
    idle = timer
  }

  const getWorker = async (key: string, open: () => Promise<Runtime>) => {
    if (closing) await closing
    if (current && (current.key !== key || !(await current.ready).usable)) await closeWorker()
    const worker = current ??= { key, ready: Promise.resolve().then(open) }
    try {
      return await worker.ready
    } catch (error) {
      if (current === worker) current = undefined
      throw error
    }
  }

  const drain = async () => {
    if (draining) return
    draining = true
    try {
      for (let job = jobs.values().next().value; job; job = jobs.values().next().value) {
        try { await job() } finally { jobs.delete(job) }
      }
    } finally {
      draining = false
      armIdle()
    }
  }

  return <Result,>(
    key: string,
    open: () => Promise<Runtime>,
    operation: (worker: Runtime) => Promise<Result>,
    signal?: AbortSignal,
  ): Promise<Result> => {
    return new Promise((resolve, reject) => {
      signal?.throwIfAborted()
      const cancel = () => {
        jobs.delete(job)
        signal?.removeEventListener("abort", cancel)
        reject(signal?.reason)
        armIdle()
      }
      const job: Job = async () => {
        signal?.removeEventListener("abort", cancel)
        try {
          signal?.throwIfAborted()
          const worker = await getWorker(key, open)
          signal?.throwIfAborted()
          const result = await operation(worker)
          signal?.throwIfAborted()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      }
      jobs.add(job)
      cancelIdle()
      signal?.addEventListener("abort", cancel)
      void drain()
    })
  }
}
