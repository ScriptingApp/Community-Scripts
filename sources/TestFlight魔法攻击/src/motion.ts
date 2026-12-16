const layoutDuration = 0.28
const importFadeOutDuration = 0.12
const workspaceTransition = { duration: 0.4, blurRadius: 3 }

export const layoutAnimation = (): Animation => Animation.smooth({ duration: layoutDuration, extraBounce: 0 })

// 任务状态更新统一管理卡片及其下方内容的动画事务。
export const pairingLayoutAnimation = (importVisible: boolean): Animation =>
  layoutAnimation().delay(importVisible ? 0 : importFadeOutDuration)

export const importFadeAnimation = (visible: boolean): Animation =>
  Animation.easeOut(visible ? 0.18 : importFadeOutDuration).delay(visible ? layoutDuration : 0)

// 页面交接由一个原生事务推进；途中反向直接承接当前位置。
export const workspaceAnimation = (): Animation => Animation.smooth({ duration: workspaceTransition.duration, extraBounce: 0 })

// C / 浮光镜片：手机轻微纵向接续与柔焦，宽屏仍保持双栏原位。
export const workspacePagePose = (active: boolean, width: number) => {
  if (width >= 760) return {
    offset: { x: 0, y: 0 }, scaleEffect: { x: 1, y: 1, anchor: "center" as const },
    rotationEffect: { degrees: 0, anchor: "center" as const },
  }
  return {
    // 轻微失焦跟随几何事务，进入页到位即清晰；不为模糊增加独立状态或延时。
    blur: { radius: active ? 0 : workspaceTransition.blurRadius, opaque: false },
    offset: { x: 0, y: active ? 0 : 10 },
    scaleEffect: { x: active ? 1 : 0.965, y: active ? 1 : 0.965, anchor: "center" as const },
    rotationEffect: { degrees: 0, anchor: "center" as const },
  }
}

// 宽屏分区换内容：侧栏只淡换，工作区沿纵向轻接续，分割线不动。
export const workspaceRegionMotion = (active: boolean, work = false) => ({
  opacity: active ? 1 : 0,
  offset: { x: 0, y: active || !work ? 0 : 14 },
  animation: { animation: Animation.easeOut(active ? 0.24 : 0.1).delay(active ? 0.08 : 0), value: active },
})

// 显隐与几何分层：尽早显出正在展开的纸页，避免交接中段过空。
export const workspacePageFadeAnimation = (active: boolean): Animation =>
  Animation.easeOut(active ? 0.28 : 0.24)

// 弹层后的内容使用同一模糊半径，关闭时连续恢复。
export const modalBackgroundBlur = 5

// 账号摘要、详情与删除确认共用同一种纸面形变。
import { surfaceMorphDuration as accountCardDuration } from "./components/MorphSurface/animation"
export { accountCardDuration }
export { surfaceMorphAnimation as accountCardAnimation } from "./components/MorphSurface/animation"

// 成卡时先退掉完整表单，再显出摘要；内容不拖着几何弹簧重叠到收尾。
export const accountArrivalMorphAnimation = (): Animation => Animation.easeOut(0.76)
// 扫光移出可见区后即交接；有限曲线避免继续等待弹簧不可见的收尾。
export const accountArrivalSweepAnimation = (): Animation => Animation.linear(0.6)
export const accountArrivalContentAnimation = (appearing: boolean): Animation => appearing
  ? Animation.easeOut(0.2).delay(0.38)
  : Animation.easeOut(0.23)

// 图标明确绑定自己的数值，底栏前后交接独立于业务页面的切换事务。
export const selectionSymbolAnimation = (): Animation => Animation.smooth({ duration: 0.3, extraBounce: 0 })
export { selectionDockAnimation, dockIconSelectionAnimation, dockPressAnimation, dockMenuAnimation } from "./components/LiquidDock/animation"
