import { Rectangle, RoundedRectangle, type CommonViewProps, type DynamicShapeStyle } from "scripting"

export const appCardGlassOutline: DynamicShapeStyle = {
  light: "rgba(46,57,74,0.24)",
  dark: "rgba(255,255,255,0.26)",
}

const cardShape = { type: "rect", cornerRadius: 20, style: "continuous" } as const
const cardGlass = Number.parseInt(Device.systemVersion, 10) >= 26
  ? { glass: UIGlass.regular(), shape: cardShape }
  : undefined
const glassFill: DynamicShapeStyle = {
  light: "rgba(255,255,255,0.24)",
  dark: "rgba(255,255,255,0.04)",
}

export default function AppCardGlass({ accent }: { accent?: CommonViewProps["background"] }) {
  return (
    <RoundedRectangle
      cornerRadius={cardShape.cornerRadius}
      fill={cardGlass ? glassFill : "thinMaterial"}
      glassEffect={cardGlass}
      overlay={accent ? <Rectangle fill="clear" background={accent} opacity={0.65} clipShape={cardShape} /> : undefined}
      allowsHitTesting={false}
      accessibilityHidden
    />
  )
}
