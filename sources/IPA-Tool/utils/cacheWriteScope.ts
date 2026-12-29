import type { CacheCleanupKind } from "../constants/AppResources"

type CacheActivity = {
  revision: number
  clearing: boolean
  writes: Set<Promise<unknown>>
  listeners: Set<() => void>
}

const activities = new Map<CacheCleanupKind, CacheActivity>()

const activityFor = (kind: CacheCleanupKind) => {
  const existing = activities.get(kind)
  if (existing) return existing
  const activity: CacheActivity = { revision: 0, clearing: false, writes: new Set(), listeners: new Set() }
  activities.set(kind, activity)
  return activity
}

/** 在读取或请求开始前取得写入范围；清理开始后，旧请求不再写回。 */
export const captureCacheWrite = (kind: CacheCleanupKind) => {
  const activity = activityFor(kind)
  const revision = activity.clearing ? -1 : activity.revision
  const isCurrent = () => revision === activity.revision && !activity.clearing
  const write = async <Result,>(operation: () => Result | Promise<Result>) => {
    if (!isCurrent()) return
    const task = Promise.try(operation)
    activity.writes.add(task)
    try {
      return await task
    } finally {
      activity.writes.delete(task)
    }
  }
  return { isCurrent, write }
}

/** 清理尝试结束后通知持有内存快照的调用方重新读取；返回解除订阅方法。 */
export const onCacheCleanup = (kind: CacheCleanupKind, listener: () => void) => {
  const { listeners } = activityFor(kind)
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** 停止选中资源的旧写入，等已提交的写入结束再执行删除。 */
export const withCacheCleanup = async (kinds: readonly CacheCleanupKind[], clear: () => Promise<void>) => {
  const selected = kinds.map(activityFor)
  if (selected.some(activity => activity.clearing)) throw new Error("CACHE_CLEANUP_IN_PROGRESS")
  for (const activity of selected) {
    activity.revision++
    activity.clearing = true
  }
  try {
    await Promise.allSettled(selected.flatMap(activity => [...activity.writes]))
    await clear()
  } finally {
    for (const activity of selected) activity.clearing = false
    selected.forEach(activity => activity.listeners.forEach(listener => {
      void Promise.try(listener).catch(() => {})
    }))
  }
}
