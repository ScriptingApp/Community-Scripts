import type { AccountsModel } from "../../../accounts/accountStore"
import type { AccountIndex } from "../../../accounts/accountState"

// 集合只管理账号身份；每个账号的忙碌状态独立维护，避免批量操作反复扫描全部记录。
export const observeAccountAvailability = (model: AccountsModel, changed: (ready: boolean) => void, entriesChanged: () => void): (() => void) => {
  const subscriptions = new Map<string, () => void>(), busy = new Set<string>()
  let entries: AccountIndex[] | undefined, active = true
  const publish = (): void => {
    if (active) changed(subscriptions.size > 0 && !busy.size && !model.list.read().loading && !model.form?.read().adding)
  }
  const reconcile = (): void => {
    const next = model.list.read().entries
    if (entries !== next) {
      entries = next
      const ids = new Set(next.map(entry => entry.id))
      subscriptions.forEach((stop, id) => { if (!ids.has(id)) { stop(); subscriptions.delete(id); busy.delete(id) } })
      ids.forEach(id => {
        if (subscriptions.has(id)) return
        const source = model.account(id)
        let operation = source.read().operation
        if (operation) busy.add(id)
        subscriptions.set(id, source.subscribe(() => {
          const next = source.read().operation
          if (!active || operation === next) return
          operation = next
          if (next) busy.add(id); else busy.delete(id)
          publish()
        }))
      })
      entriesChanged()
    }
    publish()
  }
  const stopList = model.list.subscribe(reconcile), stopForm = model.form?.subscribe(publish)
  reconcile()
  return () => {
    active = false; stopList(); stopForm?.()
    subscriptions.forEach(stop => stop()); subscriptions.clear(); busy.clear()
  }
}
