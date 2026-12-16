import { Color, ColorScheme } from "scripting"

/** NetEase-inspired brand red used across MeloX UI. */
export const ACCENT: Color = "rgba(236, 65, 65, 1.00)"

/**
 * Home / player-card chrome that follows system light/dark.
 * Dark keeps the previous Discover-style canvas; light uses semantic fills
 * so status bar + page no longer clash under light appearance.
 */
export type SurfacePalette = {
  pageBg: Color
  cardBg: Color
  chip: Color
  chipOn: Color
  text: Color
  textDim: Color
  textFaint: Color
  control: Color
  muted: Color
  soft: Color
  playBtnBg: Color
  coverPlaceholderBg: Color
  coverPlaceholderFg: Color
}

export function surfacePalette(scheme: ColorScheme): SurfacePalette {
  if (scheme === "light") {
    return {
      pageBg: "systemBackground",
      cardBg: "secondarySystemBackground",
      chip: "secondarySystemFill",
      chipOn: "tertiarySystemFill",
      text: "label",
      textDim: "secondaryLabel",
      textFaint: "tertiaryLabel",
      control: "label",
      muted: "tertiaryLabel",
      soft: "secondaryLabel",
      playBtnBg: "tertiarySystemFill",
      coverPlaceholderBg: "secondarySystemFill",
      coverPlaceholderFg: "secondaryLabel",
    }
  }

  return {
    pageBg: "#121212",
    cardBg: "rgba(255,255,255,0.08)",
    chip: "rgba(255,255,255,0.10)",
    chipOn: "rgba(255,255,255,0.22)",
    text: "white",
    textDim: "rgba(255,255,255,0.58)",
    textFaint: "rgba(255,255,255,0.34)",
    control: "white",
    muted: "rgba(255,255,255,0.38)",
    soft: "rgba(255,255,255,0.55)",
    playBtnBg: "rgba(255,255,255,0.16)",
    coverPlaceholderBg: "rgba(255,255,255,0.12)",
    coverPlaceholderFg: "rgba(255,255,255,0.42)",
  }
}
