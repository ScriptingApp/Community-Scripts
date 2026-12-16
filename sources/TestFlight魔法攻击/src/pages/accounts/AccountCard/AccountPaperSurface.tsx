import { RoundedRectangle } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../../theme"

// 列表与飞入摘要共用静态纸面；材质不持有业务或动画状态。
export const AccountPaperSurface = ({ selected = false, drawShadow = true }: { selected?: boolean; drawShadow?: boolean }): VirtualNode => {
  const theme = useTheme()
  return <RoundedRectangle cornerRadius={24}
    fill={selected ? theme.accountSelectedSurface : { stops: [
      { color: theme.surface, location: 0 },
      { color: theme.surface, location: 0.45 },
      { color: theme.accountSurfaceShade, location: 1 },
    ], startPoint: "topLeading", endPoint: "bottomTrailing" }}
    stroke={selected ? theme.accountSelectedBorder : { shapeStyle: { stops: [
      { color: theme.surfaceHighlight, location: 0 },
      { color: theme.border, location: 0.4 },
      { color: theme.border, location: 1 },
    ], startPoint: "topLeading", endPoint: "bottomTrailing" }, strokeStyle: { lineWidth: 1 } }}
    shadow={!drawShadow ? undefined : selected ? { color: theme.accountSelectedHalo, radius: 1, y: 0 }
      : { color: theme.accountSurfaceShadow, radius: 6, y: 4 }}
    allowsHitTesting={false} accessibilityHidden />
}
