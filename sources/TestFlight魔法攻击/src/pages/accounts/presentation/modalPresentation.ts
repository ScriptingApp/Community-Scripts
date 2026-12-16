import { createStateSource } from "../../../shared/EventBus"
import { useBusState } from "../../../hooks/useBusState"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { accountCardAnimation } from "../../../motion"

// 生命周期仍由卡片负责；只有这一份展示状态驱动蒙层、模糊和工具栏。
// 订阅限于装饰宿主，不让页面根、列表和业务 hook 随之执行。
export const createModalPresentation = () => {
  const visible = createStateSource(false)
  const menu = createStateSource<{ dismiss: () => void } | null>(null)
  let close: (() => void) | undefined
  const bindDismiss = (action: () => void): (() => void) => {
    close = action
    return () => { if (close === action) { close = undefined; visible.write(false) } }
  }
  return { visible, menu, change: visible.write, bindDismiss, dismiss: (): void => { scheduleUI(() => close?.()) } }
}
export type ModalPresentation = ReturnType<typeof createModalPresentation>
const animateModal = (change: () => void): void => { void withAnimation(accountCardAnimation(), change) }
export const useModalVisible = (modal: ModalPresentation): boolean => useBusState(modal.visible, animateModal)
