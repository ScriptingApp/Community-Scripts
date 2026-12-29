import type { Color, LinearGradient } from "scripting"
import type { AccountCardColor } from "../../../utils/accountCardColors"

type GradientColors = [Color, Color, Color, Color]
const diagonal = (colors: Color[]): LinearGradient => ({ colors, startPoint: "topLeading", endPoint: "bottomTrailing" })
const palettes = {
  ice: {
    light: ["#EDF7FF", "#C7E0F5", "#E4F0FB", "#BBD3E9"],
    dark: ["#3E5D7D", "#2E4B6A", "#3E6082", "#253C57"],
  },
  violet: {
    light: ["#F3EFFB", "#DCD1ED", "#EEE7F8", "#D7CCE9"],
    dark: ["#5B4C75", "#46365F", "#554670", "#382B50"],
  },
  mint: {
    light: ["#ECF8F3", "#C9E6D9", "#E3F2EB", "#BDDACD"],
    dark: ["#3B6258", "#2C5148", "#365E52", "#233D36"],
  },
  sand: {
    light: ["#FFF7E7", "#EBDABD", "#F7EDDA", "#E5D1B0"],
    dark: ["#64523A", "#513E2A", "#604A31", "#423222"],
  },
  rose: {
    light: ["#FCF0F3", "#ECCFD9", "#F5E1E9", "#E8C9D6"],
    dark: ["#6A485A", "#553649", "#634054", "#472E3D"],
  },
  pearl: {
    light: ["#F6F8FA", "#DDE2E7", "#ECF0F3", "#CCD4DC"],
    dark: ["#535D6A", "#424B57", "#4E5967", "#333B46"],
  },
} satisfies Record<AccountCardColor, { light: GradientColors; dark: GradientColors }>

export const accountCardFill = (color: AccountCardColor, dark: boolean) =>
  diagonal(palettes[color][dark ? "dark" : "light"])

export const accountCardGloss = {
  light: diagonal(["rgba(255,255,255,0.58)", "rgba(255,255,255,0.18)", "clear", "rgba(54,77,120,0.07)"]),
  dark: diagonal(["rgba(237,247,255,0.09)", "rgba(223,241,255,0.07)", "clear", "rgba(4,10,23,0.16)"]),
}

export const accountCardRim = {
  light: diagonal(["rgba(255,255,255,0.98)", "rgba(255,255,255,0.58)", "rgba(79,101,129,0.31)"]),
  dark: diagonal(["rgba(215,237,255,0.83)", "rgba(184,214,248,0.52)", "rgba(149,183,223,0.28)"]),
}
