import { Rectangle, type DynamicShapeStyle } from "scripting"

const makeBackground = (colors: `#${string}`[]) => ({
  colors,
  startPoint: "topLeading",
  endPoint: "bottomTrailing",
} as const)

export const pageBackground = {
  light: makeBackground(["#F2F5F6", "#DFE6ED", "#C7D0DB"]),
  dark: makeBackground(["#34414C", "#222B36", "#111821"]),
} satisfies DynamicShapeStyle

export function PageBackground() {
  return <Rectangle fill={pageBackground} ignoresSafeArea allowsHitTesting={false} />
}
