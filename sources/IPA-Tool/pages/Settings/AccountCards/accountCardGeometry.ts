const actionGap = 6
const railInset = 6
const preferredReflectionGap = 4
const portraitReflectionLift = 104
const portraitCardNudge = 5
const phoneCardDrop = 25
const maxWideTopInset = 112
const pagerReflectionInset = 8
export const accountCardShape = { type: "rect", cornerRadius: 20, style: "continuous" } as const
export const accountControlSize = 44

export const clampCardValue = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export const accountCarouselLayout = (width: number, height: number, single: boolean, isPhone: boolean) => {
  const portrait = width < 520
  const cardDrop = isPhone ? phoneCardDrop : 0
  const minTopInset = portrait ? 2 : 12
  const ratio = portrait ? 3 / 4 : 1.81
  const reflectionScale = portrait ? (single ? 0.70 : 0.72) : 0.64
  const widthFraction = portrait ? (single ? 0.76 : 0.70) : (single ? 0.86 : 0.68)
  const availableWidth = Math.max(0, width - 2 * (accountControlSize + actionGap + railInset))
  const cardWidth = Math.min(width * widthFraction, single ? 480 : 450, availableWidth)
  const cardHeight = cardWidth / ratio
  const compactPager = portrait && !single
  const trackPadding = portrait ? (compactPager ? 16 : 36) : 24
  const footerHeight = single ? 0 : accountControlSize
  const bottomClearance = compactPager ? 72 : 18
  const baseHeight = cardHeight + trackPadding + footerHeight + bottomClearance
  const minReflection = cardHeight * (compactPager ? 0.12 : 0.24)
  const maxReflection = cardHeight * reflectionScale
  const preferredTopInset = Math.max(minTopInset, height * (portrait ? 0.17 : 0.20))
  const baseReflection = clampCardValue(height - preferredTopInset - baseHeight, minReflection, maxReflection)
  const lift = portrait
    ? Math.max(0, Math.min(portraitReflectionLift, preferredTopInset - minTopInset, maxReflection - baseReflection) - portraitCardNudge)
    : 0
  const reflectionBudget = Math.max(0, baseReflection + lift - cardDrop)
  const floatingOverlap = compactPager ? Math.min(footerHeight, cardHeight - reflectionBudget) : 0
  const topInset = (portrait || isPhone ? preferredTopInset - lift : Math.min(preferredTopInset, maxWideTopInset)) + cardDrop
  const naturalReflectionSpace = reflectionBudget + floatingOverlap
  const reflectionGap = Math.min(preferredReflectionGap, isPhone ? cardHeight : naturalReflectionSpace)
  const reflectionHeight = isPhone ? cardHeight / 2 : naturalReflectionSpace - reflectionGap
  const reflectionSpace = reflectionGap + reflectionHeight
  const preferredPagerSpacing = isPhone ? reflectionBudget - reflectionSpace : -floatingOverlap
  const lastFloatingSpacing = -trackPadding - footerHeight / 2 - Math.min(pagerReflectionInset, reflectionHeight / 2)
  const pagerSpacing = isPhone && compactPager && reflectionHeight > 0
    ? Math.min(preferredPagerSpacing, lastFloatingSpacing)
    : preferredPagerSpacing
  const pairHeight = cardHeight + reflectionSpace
  return {
    portrait, cardWidth, cardHeight, reflectionHeight, reflectionGap, pairHeight, topInset, trackPadding,
    pagerSpacing: single ? 0 : pagerSpacing || 0,
    actionsOffset: (cardWidth + accountControlSize) / 2 + actionGap,
    distance: cardWidth * (portrait ? 0.85 : 0.83),
  }
}
