// 只保存当前输入框的失焦动作；焦点样式仍由输入框自己持有，不通知表单或列表。
export const createLoginFocus = () => {
  let current: (() => void) | undefined
  return {
    activate: (blur: () => void): void => { current = blur },
    release: (blur: () => void): void => { if (current === blur) current = undefined },
    blur: (): boolean => {
      if (!current) return false
      const action = current
      current = undefined
      action()
      Keyboard.hide()
      return true
    },
  }
}
export type LoginFocus = ReturnType<typeof createLoginFocus>
