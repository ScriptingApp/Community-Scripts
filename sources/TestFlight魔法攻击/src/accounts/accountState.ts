import { reconcileAccount } from "./accountSnapshot"
import { createStateSource } from "../shared/EventBus"
import type { AccountOperation, StoreAccount } from "./types"

export type AccountEntry = { account?: StoreAccount; operation?: AccountOperation; error: string }
export type AccountIndex = { id: string; search: string }
export type AccountListState = { entries: AccountIndex[]; loading: boolean; hasLoaded: boolean; error: string }
export type AccountFormState = { adding: boolean; error: string; retryAt?: number; canContinueVerification?: boolean }

// 集合、单个账号和添加表单各有自己的通知范围，不把单账号变化广播给整页。
export const createAccountState = () => {
  const list = createStateSource<AccountListState>({ entries: [], loading: true, hasLoaded: false, error: "" })
  const form = createStateSource<AccountFormState>({ adding: false, error: "" })
  const records = new Map<string, ReturnType<typeof createStateSource<AccountEntry>>>()
  const versions = new Map<string, number>()
  const promotions = new Map<string, number>()
  let orderVersion = 0
  const account = (id: string) => {
    let source = records.get(id)
    if (source) return source
    source = createStateSource<AccountEntry>({ error: "" })
    records.set(id, source)
    return source
  }
  const indexEntry = (value: StoreAccount): AccountIndex => ({
    id: value.id, search: `${value.appleId ?? ""} ${value.dsId ?? ""} ${value.accountId ?? ""} ${value.id} ${value.region?.name ?? ""}`.toLowerCase(),
  })
  const writeRecord = (id: string, value: AccountEntry): void => {
    const source = account(id), previous = source.read()
    // 即使内容相同，较新的本地刷新也不能被在途旧扫描覆盖。
    if (previous.account !== value.account) versions.set(id, (versions.get(id) ?? 0) + 1)
    const next = value.account ? { ...value, account: reconcileAccount(previous.account, value.account) } : value
    if (previous.account === next.account && previous.operation === next.operation && previous.error === next.error) return
    source.write(next)
  }
  const update = (id: string, next: AccountEntry): void => {
    const previous = account(id).read().account
    writeRecord(id, next)
    const value = account(id).read().account
    if (!value || value === previous) return
    const entry = indexEntry(value)
    if (previous && indexEntry(previous).search === entry.search) return
    const entries = list.read().entries
    const old = entries.find(item => item.id === id)
    if (!old || old.search === entry.search) return
    list.write({ ...list.read(), entries: entries.map(item => item.id === id ? entry : item) })
  }
  const insert = (value: StoreAccount): void => {
    writeRecord(value.id, { account: value, operation: account(value.id).read().operation, error: "" })
    promotions.set(value.id, ++orderVersion)
    const entries = list.read().entries.filter(item => item.id !== value.id)
    list.write({ ...list.read(), entries: [indexEntry(value), ...entries] })
  }
  const moveToFront = (id: string): void => {
    const previous = list.read(), entry = previous.entries.find(item => item.id === id)
    if (entry) promotions.set(id, ++orderVersion)
    if (entry && previous.entries[0] !== entry) list.write({ ...previous, entries: [entry, ...previous.entries.filter(item => item.id !== id)] })
  }
  const remove = (id: string): void => {
    promotions.delete(id)
    writeRecord(id, { error: "" })
    list.write({ ...list.read(), entries: list.read().entries.filter(item => item.id !== id) })
  }
  const capture = () => ({ versions: new Map(versions), orderVersion })
  const replace = (values: StoreAccount[], before: ReturnType<typeof capture>): void => {
    // 列表请求不能覆盖等待期间已添加、刷新或删除的账号。
    const remoteIds = new Set(values.map(value => value.id))
    const changed = (id: string): boolean => versions.get(id) !== before.versions.get(id)
    // 扫描开始后的本地置顶也属于变更；同号重登飞入时不能被旧顺序挪走。
    const retained = list.read().entries.filter(entry => (promotions.get(entry.id) ?? 0) > before.orderVersion || (changed(entry.id) && !remoteIds.has(entry.id)))
      .map(entry => account(entry.id).read().account!)
    const merged = [...retained]
    const retainedIds = new Set(retained.map(value => value.id))
    values.forEach(value => {
      const next = changed(value.id) ? account(value.id).read().account : value
      if (next && !retainedIds.has(next.id)) merged.push(next)
    })
    const ids = new Set(merged.map(value => value.id))
    for (const entry of list.read().entries) {
      if (!ids.has(entry.id)) { writeRecord(entry.id, { error: "" }); promotions.delete(entry.id) }
    }
    merged.forEach(value => writeRecord(value.id, { ...account(value.id).read(), account: value }))
    const previous = list.read(), next = merged.map(indexEntry)
    const unchanged = next.length === previous.entries.length && next.every((entry, i) => entry.id === previous.entries[i].id && entry.search === previous.entries[i].search)
    list.write({ entries: unchanged ? previous.entries : next, loading: false, hasLoaded: true, error: "" })
  }
  return { list, form, account, update, insert, remove, capture, replace, moveToFront }
}
