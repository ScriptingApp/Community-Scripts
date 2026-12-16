import { createStateSource, selectStateSource } from "../../../shared/EventBus"
import type { CardOrigin } from "./CardSource"
import type { AddTriggerKind } from "./AccountAddTrigger"
import { createAnimationHandoff } from "./animationHandoff"
import type { Rect } from "scripting"

export type CardPresentation = { token: number; origin: CardOrigin } & ({ kind: "detail"; id: string } | { kind: "add"; trigger: AddTriggerKind; arrivalId?: string; inserting?: boolean })
export type AccountInsertionTarget = { frame: () => Rect | undefined; prepare: () => Promise<void>; reveal: () => void }
// 集合只通知轻量图层宿主；源入口和命中区域分别投影，不传播到页面或业务内容。
export const createCardPresentations = () => {
  const layers = createStateSource<CardPresentation[]>([]), active = createStateSource<number | null>(null)
  const gate = createAnimationHandoff()
  let sequence = 0, close: (() => void) | undefined
  let insertionTarget: AccountInsertionTarget | undefined
  const key = (item: CardPresentation): string => item.kind === "detail" ? `detail:${item.id}` : `add:${item.trigger}`
  const hidden = new Map<string, ReturnType<typeof selectStateSource<CardPresentation[], boolean>>>()
  const arrivals = new Map<string, ReturnType<typeof selectStateSource<CardPresentation[], boolean>>>()
  const arrivalSource = (id: string) => {
    let source = arrivals.get(id)
    if (!source) {
      source = selectStateSource(layers, items => items.some(item => item.kind === "add" && item.arrivalId === id))
      arrivals.set(id, source)
    }
    return source
  }
  const hiddenSource = (id: string) => {
    let source = hidden.get(id)
    if (!source) { source = selectStateSource(layers, items => items.some(item =>
      item.kind === "add" && item.arrivalId ? `detail:${item.arrivalId}` === id : key(item) === id)); hidden.set(id, source) }
    return source
  }
  const request = (item: Omit<Extract<CardPresentation, { kind: "detail" }>, "token"> | Omit<Extract<CardPresentation, { kind: "add" }>, "token">, accept: () => boolean): void => {
    gate.request(() => {
      if (!accept()) return false
      const next = { ...item, token: ++sequence }
      close = undefined
      active.write(next.token)
      layers.write([...layers.read(), next])
      return true
    })
  }
  const finished = (token: number, release: () => void): void => {
    const remove = (): void => layers.write(layers.read().filter(item => item.token !== token))
    if (active.read() !== token) { remove(); return }
    gate.complete(() => { active.write(null); close = undefined; remove(); release() })
  }
  return { layers, active, request, finished, hiddenSource, arrivalSource,
    holdingAdd: selectStateSource(layers, items => items.some(item => item.kind === "add" && !item.inserting)),
    authenticated: (token: number, id: string): void => {
      layers.write(layers.read().map(item => item.token === token && item.kind === "add" ? { ...item, arrivalId: id } : item))
    },
    bindInsertionTarget: (target: AccountInsertionTarget): (() => void) => {
      insertionTarget = target
      return () => { if (insertionTarget === target) insertionTarget = undefined }
    },
    insertionFrame: (): Rect | undefined => insertionTarget?.frame(),
    prepareInsertion: async (): Promise<Rect | undefined> => {
      const target = insertionTarget
      await target?.prepare()
      return target === insertionTarget ? target?.frame() : undefined
    },
    insert: (token: number): void => {
      layers.write(layers.read().map(item => item.token === token && item.kind === "add" ? { ...item, inserting: true } : item))
      // 与浮层几何在同一个原生事务中提交，旧卡片直接让位，不延后一轮启动布局动画。
      insertionTarget?.reveal()
    },
    bindClose: (token: number, action: () => void): void => { if (active.read() === token) close = action },
    dismiss: (): void => close?.(),
    changed: (token: number, expanded: boolean, change: (value: boolean) => void): void => {
      if (active.read() !== token) return
      gate.animationChanged(expanded); change(expanded)
    },
    dispose: gate.dispose,
  }
}
export type CardPresentations = ReturnType<typeof createCardPresentations>
