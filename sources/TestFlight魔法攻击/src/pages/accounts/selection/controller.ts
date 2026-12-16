import { observeAccountAvailability } from "./availability"
import { cardExpansionFeedback, accountSelectionFeedback } from "../../../feedback"
import { createStateSource, selectStateSource } from "../../../shared/EventBus"
import type { AccountsModel } from "../../../accounts/accountStore"
import type { CardOrigin } from "../presentation/CardSource"

type Mode = { editing: boolean; busy: boolean }
export type SelectionItem = { editing: boolean; selected: boolean }
export const idleSelectionItem = createStateSource<SelectionItem>({ editing: false, selected: false })
type Controls = { ids: string[]; total: number; completed: number; operation?: "refreshing" | "deleting"; message: string }

// 模式、每张卡片、操作栏和删除确认分别订阅；单选变化不广播给列表和工作台。
export const createAccountSelection = () => {
 const mode = createStateSource<Mode>({ editing: false, busy: false })
 const editing = selectStateSource(mode, value => value.editing)
 const busy = selectStateSource(mode, value => value.busy)
 const controls = createStateSource<Controls>({ ids: [], total: 0, completed: 0, message: "" })
 const confirmation = createStateSource<CardOrigin | null>(null)
 const confirmationEditing = createStateSource(true)
 const canRunAll = createStateSource(false)
 const items = new Map<string, ReturnType<typeof createStateSource<SelectionItem>>>()
 let model: AccountsModel | undefined, alive = true, generation = 0
 let accountsReady = false
 let collapse: (() => void) | undefined
 let pendingDeleteIds: string[] = []
 const item = (id: string) => {
   let source = items.get(id)
   if (!source) { source = createStateSource<SelectionItem>({ editing: mode.read().editing, selected: controls.read().ids.includes(id) }); items.set(id, source) }
   return source
 }
 const publish = (ids: string[], message = ""): void => {
   const selected = new Set(ids), editing = mode.read().editing
   items.forEach((source, id) => {
     const previous = source.read(), next = { editing, selected: selected.has(id) }
     if (previous.editing !== next.editing || previous.selected !== next.selected) source.write(next)
   })
   controls.write({ ...controls.read(), ids, message })
 }
 const available = (): string[] => model?.list.read().entries.map(entry => entry.id) ?? []
 const refreshAvailability = (): void => {
   canRunAll.write(alive && accountsReady && !mode.read().busy && !confirmation.read())
 }
 const enter = (id?: string): void => {
   if (!alive || mode.read().busy || confirmation.read()) return
   if (id && !available().includes(id)) return
   if (!mode.read().editing) mode.write({ editing: true, busy: false })
   publish(id ? [...new Set([...controls.read().ids, id])] : controls.read().ids)
 }
 const leave = (): void => {
   if (!mode.read().editing || mode.read().busy || confirmation.read()) return
   mode.write({ editing: false, busy: false }); publish([])
 }
 const toggle = (id: string): void => {
   if (!alive || !mode.read().editing || mode.read().busy || confirmation.read() || !available().includes(id)) return
   const ids = controls.read().ids
   accountSelectionFeedback()
   publish(ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id])
 }
 const invertSelection = (): void => {
   if (!alive || !mode.read().editing || mode.read().busy || confirmation.read()) return
   const selected = new Set(controls.read().ids)
   publish(available().filter(id => !selected.has(id)))
 }
 const bind = (next: AccountsModel): (() => void) => {
   model = next; alive = true; generation++
   const reconcile = (): void => {
     const current = controls.read(), valid = new Set(available())
     const ids = current.ids.filter(id => valid.has(id))
     if (ids.length !== current.ids.length) publish(ids, current.message)
   }
   const subscriptions: (()=>void)[] = []
   subscriptions.push(mode.subscribe(refreshAvailability), confirmation.subscribe(refreshAvailability))
   subscriptions.push(observeAccountAvailability(next, ready => { accountsReady = ready; refreshAvailability() }, reconcile))
   return () => { subscriptions.forEach(stop=>stop()); if (model === next) { alive = false; generation++; model = undefined; accountsReady = false; collapse = undefined; canRunAll.write(false) } }
 }
 const requestDelete = (origin: CardOrigin, all=false): void => {
   if (!alive || mode.read().busy || confirmation.read() || (all ? !canRunAll.read() : !mode.read().editing || !controls.read().ids.length)) return
   cardExpansionFeedback()
   pendingDeleteIds = [...(all ? available() : controls.read().ids)]
   confirmationEditing.write(mode.read().editing)
   confirmation.write(origin)
   controls.write({ ...controls.read(), total: pendingDeleteIds.length, completed: 0, message: "" })
 }
 const dismiss = (): void => { if (!mode.read().busy) collapse?.() }
 const closed = (): void => {
   collapse = undefined; pendingDeleteIds = []; confirmation.write(null)
 }
 const run = async (operation: "refreshing" | "deleting", all=false): Promise<void> => {
   const current = model, ticket = generation
   if (!alive || !current || mode.read().busy || (operation === "refreshing" ? confirmation.read() || (all ? !canRunAll.read() : !mode.read().editing) : !confirmation.read())) return
   const ids = [...(operation === "deleting" ? pendingDeleteIds : all ? available() : controls.read().ids)].filter(id => current.account(id).read().account)
   if (!ids.length) { if (operation === "deleting") { pendingDeleteIds = []; collapse?.() }; return }
   mode.write({ editing: false, busy: true }); publish([])
   controls.write({ ...controls.read(), operation, completed: 0, total: ids.length, message: "" })
   const failed: string[] = []
   for (const id of ids) {
     if (!alive || generation !== ticket) return
     // 逐账号复用原操作，避免中转永久存储的多个写入互相争抢。
     let success=false
     try { success=await current.operate(id, operation) } catch { /* 当前账号失败不阻断后续快照。 */ }
     if (!alive || generation !== ticket) return
     if (!success) failed.push(id)
     controls.write({ ...controls.read(), completed: controls.read().completed + 1 })
   }
   const verb = operation === "refreshing" ? "刷新" : "删除"
   controls.write({ ...controls.read(), operation: undefined, message: failed.length ? `${ids.length - failed.length} 项已${verb}，${failed.length} 项失败，可重试` : `已${verb} ${ids.length} 个账号` })
   mode.write({ editing: false, busy: false })
   if (operation === "deleting") {
     pendingDeleteIds = failed
     if (!failed.length) collapse?.()
   }
 }
 return { mode, editing, busy, controls, confirmation, confirmationEditing, canRunAll, item, bind, enter, leave, toggle, invertSelection, requestDelete, dismiss, closed,
   requestDeleteAll: (origin:CardOrigin):void => requestDelete(origin,true),
   refreshAll: ():Promise<void> => run("refreshing",true),
   notify: (message: string): void => { if (alive) controls.write({ ...controls.read(), message }) },
   bindClose: (close: () => void): void => { collapse = close },
   refresh: (): Promise<void> => run("refreshing"), remove: (): Promise<void> => run("deleting") }
}
export type AccountSelection = ReturnType<typeof createAccountSelection>
