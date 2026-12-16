import { RoundedRectangle } from "scripting";
import { InputGlassSurface } from "./InputGlassSurface";
export const squircleRadius = 18;

export const loginPanelGlassProps = {
  background: <InputGlassSurface radius={squircleRadius} />,
  overlay: (
    <RoundedRectangle
      padding={-0.5}
      cornerRadius={squircleRadius}
      fill="clear"
      allowsHitTesting={false}
      accessibilityHidden
      stroke={{
        shapeStyle: {
          light: "rgba(255,255,255,0.56)",
          dark: "rgba(255,255,255,0.30)",
        },
        strokeStyle: { lineWidth: 0.5 },
      }}
    />
  ),
  shadow: {
    color: "rgba(72,88,120,0.16)",
    radius: 12,
    y: 5,
  },
} as const;

export const pillGlassProps = {
  padding: { horizontal: 16, vertical: 12 },
  frame: { maxWidth: "infinity", minHeight: 56, alignment: "leading" },
  ...loginPanelGlassProps,
} as const;

// One native glass material for both the full-width and compact loading states.
export const loginButtonGlass = UIGlass.clear()
  .tint("rgba(30,126,218,0.16)")
  .interactive(false);

export const loginButtonForeground = {
  light: "#084D91",
  dark: "#B9DEFF",
} as const;
