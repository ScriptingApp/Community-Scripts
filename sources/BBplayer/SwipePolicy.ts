export type SwipeDecision = "previous" | "next" | "cancel"

export interface SwipeInput {
  translationX: number
  translationY: number
  predictedY: number
  velocityY: number
  pageHeight: number
  hasPrevious: boolean
}

export function decideSwipe(input: SwipeInput): SwipeDecision {
  const vertical = Math.abs(input.translationY) > Math.abs(input.translationX)
  if (!vertical) return "cancel"

  const projected = Math.abs(input.predictedY) > Math.abs(input.translationY)
    ? input.predictedY
    : input.translationY
  const threshold = Math.min(110, Math.max(1, input.pageHeight) * 0.18)
  const enoughDistance = Math.abs(input.translationY) >= threshold
  const enoughMomentum = Math.abs(input.velocityY) >= 650 && Math.abs(projected) >= 70
  if (!enoughDistance && !enoughMomentum) return "cancel"

  // 常见短视频方向：手指上滑进入下一条，手指下滑返回上一条。
  if (projected < 0) return "next"
  if (projected > 0) return input.hasPrevious ? "previous" : "cancel"
  return "cancel"
}
