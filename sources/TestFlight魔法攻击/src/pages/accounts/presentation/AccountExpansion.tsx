import type { VirtualNode } from "scripting"
import type { Color, CommonViewProps, Rect, Size } from "scripting"
import { MorphSurface, type MorphSurfaceStyle } from "../../../components/MorphSurface"
import { accountCardAnimation } from "../../../motion"
import { useTheme } from "../../../theme"
import { cardExpansionFeedback } from "../../../feedback"

export type AccountExpansionProps = { source: Rect; getSource: () => Rect; target: Rect; viewport: Size; children: VirtualNode; summary: VirtualNode | ((returning: boolean, frame: Rect) => VirtualNode); sourceRadius?: number; targetRadius?: number; targetSurface?: VirtualNode; rotation3DEffect?: CommonViewProps["rotation3DEffect"]; docking?: boolean; reopenOnReturn?: boolean; sourceSurface?: { fill: Color; border: Color; shadow: Color; glass?: boolean; flow?: boolean; returnOpacity?: number }; onExpandedChange?: (expanded: boolean) => void; onClosed: () => void; bindClose: (close: () => void) => void; topOffset?: number; leftOffset?: number }
// Business adapter: theme, feedback and legacy account call sites stay outside the generic surface.
export const AccountExpansion = ({ source, getSource, target, viewport, children, summary, sourceRadius = 24, targetRadius = 28,
  targetSurface, rotation3DEffect, docking = false, reopenOnReturn = true, sourceSurface, onExpandedChange, onClosed, bindClose, topOffset = 0, leftOffset = 0 }: AccountExpansionProps): VirtualNode => {
  const theme = useTheme()
  const targetStyle: MorphSurfaceStyle = { fill: theme.surface, border: theme.border, content: targetSurface,
    shadow: { color: docking ? theme.accountSurfaceShadow : theme.surfaceShadow, radius: docking ? 6 : 24, y: docking ? 4 : 12 } }
  const sourceStyle: MorphSurfaceStyle = { fill: sourceSurface?.fill ?? theme.surface, border: sourceSurface?.border ?? theme.border, glass: sourceSurface?.glass,
    shadow: { color: docking ? theme.accountSurfaceShadow : sourceSurface?.shadow ?? theme.surfaceShadow, radius: docking ? 6 : sourceSurface ? 16 : 2, y: docking ? 4 : sourceSurface ? 6 : 3 } }
  return <MorphSurface origin={{ frame: source, current: getSource, radius: sourceRadius, surface: sourceStyle }}
    target={{ frame: target, radius: targetRadius, surface: targetStyle }} viewport={{ ...viewport, x: leftOffset, y: topOffset }}
    preview={summary} motion={accountCardAnimation} reversible={reopenOnReturn} start={sourceSurface?.flow ? "appear" : "effect"}
    rotation3DEffect={rotation3DEffect} modal fadeHost={!sourceSurface} closingOpacity={sourceSurface?.returnOpacity ?? 1}
    onChange={onExpandedChange} onReopen={cardExpansionFeedback} onClosed={onClosed} bindClose={bindClose}>{children}</MorphSurface>
}
