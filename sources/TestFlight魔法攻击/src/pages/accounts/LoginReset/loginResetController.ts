import { createStateSource } from "../../../shared/EventBus"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { resetLogin } from "../../../accounts/reset"
import type { AccountsModel } from "../../../accounts/accountStore"
import type { AccountSelection } from "../selection/controller"
import type { CardOrigin } from "../presentation/CardSource"

// 展示、请求与结果各自通知叶组件，不把重置阶段传播到账号列表。
export const createLoginReset = (model: AccountsModel, selection: AccountSelection, execute = resetLogin, menuChanged?: (menu: { dismiss: () => void } | null) => void) => {
  const presentation = createStateSource<CardOrigin | null>(null)
  const menu = createStateSource<CardOrigin | null>(null)
  const operation = createStateSource({ busy: false, error: "" })
  let collapse: (() => void) | undefined, notice = "", alive = true
  let collapseMenu: (() => void) | undefined
  let feedback: ReturnType<typeof setTimeout> | undefined
  const request = (origin: CardOrigin): void => {
    if (!alive || presentation.read() || selection.editing.read() || selection.busy.read() || model.form.read().adding) return
    menu.write(null); menuChanged?.(null); collapseMenu = undefined
    operation.write({ busy: false, error: "" }); presentation.write(origin)
  }
  const dismissMenu = (): void => {
    const close = collapseMenu
    collapseMenu = undefined; menu.write(null); menuChanged?.(null); close?.()
  }
  const showMenu = (origin: CardOrigin, close: () => void): void => {
    if (!alive || presentation.read() || selection.editing.read() || selection.busy.read() || model.form.read().adding) return
    collapseMenu = close; menu.write(origin); menuChanged?.({ dismiss: dismissMenu })
  }
  const dismiss = (): void => { if (!operation.read().busy) collapse?.() }
  const confirm = async (): Promise<void> => {
    if (!alive || !presentation.read() || operation.read().busy || selection.busy.read() || model.form.read().adding) return
    operation.write({ busy: true, error: "" })
    try {
      await execute()
      if (!alive) return
      model.clear(); selection.leave(); notice = "登录数据已重置"
      operation.write({ busy: false, error: "" }); collapse?.()
    } catch (error) {
      if (alive) operation.write({ busy: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
  const closed = (): void => {
    collapse = undefined; presentation.write(null)
    const message = notice; notice = ""
    if (message) feedback = scheduleUI(() => { if (alive) selection.notify(message) })
  }
  return { menu, showMenu, dismissMenu, presentation, operation, request, dismiss, confirm, closed,
    bindClose: (close: () => void): void => { collapse = close },
    dispose: (): void => { alive = false; clearTimeout(feedback); collapse = undefined; collapseMenu = undefined; menu.write(null); menuChanged?.(null) } }
}
export type LoginResetController = ReturnType<typeof createLoginReset>
