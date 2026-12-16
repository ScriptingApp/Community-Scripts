import type { Rect, Size } from "scripting"

export const accountSpace = "store-account-viewport"
export const accountCardHeight = (wide: boolean): number => wide ? 228 : 148
export type SafeAreaInsets = { leading: number; top: number; trailing: number; bottom: number }

// 正文已延伸到窗口底部，补回全局顶部距离及底部安全区，得到完整覆盖范围。
// 不使用物理屏幕高度，兼容 iPad 分屏及 Mac 窗口。
export const modalViewportSize = (viewport: Size, insets: SafeAreaInsets, contentTop: number): Size => ({
  width: viewport.width + insets.leading + insets.trailing,
  height: viewport.height + contentTop + insets.bottom,
})

export const modalViewportOffset = (insets: SafeAreaInsets, contentTop: number): { x: number; y: number } => ({
  x: -insets.leading,
  y: -contentTop,
})

// 源卡片和展开页使用同一弹层坐标，按传入视口计算中心。
export const detailFrame = (viewport: Size): Rect => {
  const width = Math.max(0, Math.min(540, viewport.width - 32))
  const height = Math.max(0, Math.min(670, viewport.height - 60))
  return { x: (viewport.width - width) / 2, y: (viewport.height - height) / 2, width, height }
}

// 添加表单采用实测内容高度，在当前视口中心上方 10pt 展开。
export const addAccountFrame = (viewport: Size, contentHeight: number): Rect => {
  const width = Math.max(0, Math.min(440, viewport.width - 32))
  const height = Math.max(0, Math.min(contentHeight, viewport.height - 40))
  return { x: (viewport.width - width) / 2, y: (viewport.height - height) / 2 - 10, width, height }
}

// 删除确认沿详情纸面的中心收拢，高度由实际文案与错误信息测量。
export const deleteAccountFrame = (viewport: Size, contentHeight: number): Rect => {
  const width = Math.max(0, Math.min(440, viewport.width - 32))
  const height = Math.max(0, Math.min(contentHeight, viewport.height - 40))
  return { x: (viewport.width - width) / 2, y: (viewport.height - height) / 2, width, height }
}
