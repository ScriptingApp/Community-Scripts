import { useRef, useState } from "scripting"
export type CardPage = 0 | 1
export const useCardPager = (initialPage: number = 0) => {
  const initial = initialPage === 1 ? 1 : 0
  const [progress, setProgress] = useState<CardPage>(initial)
  const selected = useRef<CardPage>(initial)
  const slideTo = async (target: CardPage): Promise<void> => {
    if (target === selected.current) return
    selected.current = target
    // 目标页只更新一次，原生动画可在途中切换目标。
    // 动画结束时不回写旧状态，避免覆盖用户的新选择。
    await withAnimation(Animation.smooth({ duration: 0.34, extraBounce: 0 }), () => setProgress(target))
  }
  return { progress, slideTo }
}
export type CardPager = ReturnType<typeof useCardPager>
