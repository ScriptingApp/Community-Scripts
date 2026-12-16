import type { Rect } from "scripting"

type Actions = {
  authenticated: (id: string) => void
  morph: (id: string) => Promise<void>
  revealed?: () => void
  settled?: (succeeded: boolean) => Promise<void>
  prepare: () => Promise<Rect | undefined>
  insert: (destination: Rect) => Promise<void>
  finished: () => void
}
// 登录已保存；刷新成败只决定摘要内容，不决定是否插入。等待真实原生完成，不另设动画倒计时。
export const createAccountArrival = (actions: Actions) => {
  let accepted = false, alive = true
  const begin = async (id: string, refresh: Promise<boolean>): Promise<void> => {
    if (!alive || accepted) return
    accepted = true
    actions.authenticated(id)
    const [, succeeded] = await Promise.all([actions.morph(id).then(() => { if (alive) actions.revealed?.() }), refresh])
    if (!alive) return
    // 蒙层后的滚动与落点测量在扫光期间准备，避免扫完后再空等一次滚动动画。
    const [, destination] = await Promise.all([actions.settled?.(succeeded), actions.prepare()])
    if (!alive) return
    if (destination) await actions.insert(destination)
    if (alive) actions.finished()
  }
  return { begin, authenticated: (): boolean => accepted, dispose: (): void => { alive = false } }
}
