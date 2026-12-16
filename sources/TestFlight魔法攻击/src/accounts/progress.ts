import type { AccountSyncStatus } from "./types"
import { createEventBus } from "../shared/EventBus"

// 进度与账号记录分开保存：只有订阅该账号的叶组件收到变化。
export const createAccountProgress = () => {
  const entries = new Map<string, AccountSyncStatus>()
  const bus = createEventBus<string>()
  const read = (id: string): AccountSyncStatus | undefined => entries.get(id)
  const write = (id: string, next?: AccountSyncStatus): void => {
    const previous = entries.get(id)
    if (previous?.state === next?.state && previous?.message === next?.message) return
    if (next) entries.set(id, next)
    else entries.delete(id)
    bus.emit(id)
  }
  const subscribe = (id: string, notify: () => void): (() => void) => {
    return bus.subscribe(id, notify)
  }
  return { read, write, subscribe }
}
export type AccountProgressSource = ReturnType<typeof createAccountProgress>
