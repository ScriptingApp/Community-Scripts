import type { CommonViewProps } from "scripting"

export const glassCardLayoutProps = {
  frame: {
    maxHeight: "infinity",
    maxWidth: "infinity",
    alignment: "leading",
  },
  shadow: {
    color: "rgba(72,88,120,0.16)",
    radius: 12,
    y: 5,
  },
} satisfies CommonViewProps

const cardShape = { type: "rect", cornerRadius: 20 } as const

export const passiveGlassCardStyleProps = {
  ...glassCardLayoutProps,
  glassEffect: { glass: UIGlass.clear(), shape: cardShape },
} satisfies CommonViewProps

export const glassCardStyleProps = {
  ...glassCardLayoutProps,
  glassEffect: { glass: UIGlass.clear().interactive(true), shape: cardShape },
} satisfies CommonViewProps
