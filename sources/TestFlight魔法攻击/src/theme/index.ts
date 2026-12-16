import { createContext, useContext } from "scripting"
import type { Color, Material } from "scripting"

export type Appearance = "system" | "light" | "dark"

// 所有页面共用这些语义角色，颜色值统一定义在此处，组件只选择角色。
// 相同色值可以对应不同职责，后续可独立调整。
export type RelayTheme = {
  readonly background: Color
  readonly surface: Color
  readonly surfaceRecessed: Color
  readonly sidebarGradientStart: Color
  readonly surfaceHighlight: Color
  readonly surfaceShadow: Color
  readonly textPrimary: Color
  readonly textSecondary: Color
  readonly iconSecondary: Color
  readonly paperCreaseEdge?: Color
  readonly paperCreaseDepth: number
  // 阴影峰值起点、阴影峰值终点、下沿反光位置。
  readonly paperCreaseProfile: readonly [number, number, number]
  readonly paperCreaseShadow: Color
  readonly paperCreaseHighlight: Color
  readonly border: Color
  readonly textAccent: Color
  readonly dangerWash: Color
  readonly scrim: Color
  readonly modalMaterial: Material
  readonly navigationSurface: Color
  readonly navigationForeground: Color
  readonly navigationSelectedSurface: Color
  readonly navigationSelectedForeground: Color
  readonly navigationBorder: Color
  readonly navigationShadow: Color
  readonly accent: Color
  readonly actionPrimaryBackground: Color
  readonly actionPrimaryForeground: Color
  readonly actionSecondaryBackground: Color
  readonly actionSecondaryForeground: Color
  readonly actionDisabledBackground: Color
  readonly actionDisabledForeground: Color
  readonly accountSelectedSurface: Color
  readonly accountSelectedBorder: Color
  readonly accountSelectedHalo: Color
  readonly accountSurfaceShade: Color
  readonly accountSurfaceShadow: Color
  // A 蜜蜡纸光：白天扫光为暖白双层反射，边缘光沿用夜间原版。
  readonly accountPaperLight?: {
    readonly ring: { color: Color; location: number }[]
    readonly band: { color: Color; location: number }[]
    readonly core: { color: Color; location: number }[]
  }
  readonly accountArrivalEdge: Color
  readonly selectionBackground: Color
  readonly selectionForeground: Color
  readonly statusSuccess: Color
  readonly statusDanger: Color
  readonly statusNeutral: Color
  readonly statusActive: Color
}

export const lightTheme: RelayTheme = {
  // C 浮光镜片：浅深主题都用半透表面，不再以重底色突出导航。
  navigationSurface: "rgba(255,252,245,0.68)", navigationForeground: "#7A695A",
  navigationSelectedSurface: "rgba(255,252,245,0.85)", navigationSelectedForeground: "#944C2F",
  navigationBorder: "rgba(216,199,175,0.42)", navigationShadow: "rgba(73,60,50,0.12)",
  modalMaterial: "ultraThinMaterial",
  // 背景、表面及纸张层次。
  background: "#F3EFE7", surface: "#FFFCF5", surfaceRecessed: "#E9E1D3",
  sidebarGradientStart: "#EFEAE0",
  surfaceHighlight: "rgba(255,255,255,0.9)", surfaceShadow: "rgba(73,60,50,0.055)",
  // 文字、辅助图标及装饰强调。
  textPrimary: "#493C32", textSecondary: "#7A695A", iconSecondary: "#7A695A",
  textAccent: "#944C2F", dangerWash: "rgba(166,62,54,0.08)", scrim: "rgba(43,35,28,0.6)",
  // 纸面折痕使用成对的暗边与反光，不影响普通边框。
  // 上宽下窄的明暗轮廓直接叠在所在纸面，不用卡片底色覆盖页面背景。
  paperCreaseDepth: 7, paperCreaseProfile: [0.38, 0.57, 0.68],
  paperCreaseShadow: "rgba(0,0,0,0.0353)", paperCreaseEdge: "rgba(0,0,0,0.088)", paperCreaseHighlight: "#FFFFFF",
  border: "rgba(115,90,59,0.145)", accent: "#AC5938",
  // 按钮使用成对的前景色和背景色，不借用正文或表面角色。
  actionPrimaryBackground: "#AC5938", actionPrimaryForeground: "#FFF9EF",
  actionSecondaryBackground: "#E9E1D3", actionSecondaryForeground: "#493C32",
  actionDisabledBackground: "#DAD0C1", actionDisabledForeground: "#493C32",
  accountSelectedSurface: "#FBF4EC", accountSelectedBorder: "#CC8C70", accountSelectedHalo: "rgba(172,89,56,0.16)",
  accountSurfaceShade: "#F8F3E9", accountSurfaceShadow: "rgba(73,60,50,0.09)",
  accountPaperLight: {
    ring: [
      { color: "clear", location: 0 }, { color: "#E2A27B", location: 0.28 },
      { color: "rgba(239,215,177,0.13)", location: 0.48 }, { color: "#E2A27B", location: 0.7 },
      { color: "clear", location: 1 },
    ],
    band: [
      { color: "clear", location: 0 }, { color: "rgba(216,160,117,0.18)", location: 0.2 },
      { color: "rgba(242,217,176,0.49)", location: 0.4 },
      { color: "rgba(255,255,255,0.84)", location: 0.5 },
      { color: "rgba(223,175,129,0.31)", location: 0.63 }, { color: "clear", location: 0.95 },
      { color: "clear", location: 1 },
    ],
    core: [
      { color: "clear", location: 0 }, { color: "clear", location: 0.33 },
      { color: "rgba(255,255,255,0.3)", location: 0.43 },
      { color: "rgba(255,255,255,0.92)", location: 0.48 },
      { color: "rgba(255,249,227,0.75)", location: 0.53 },
      { color: "clear", location: 0.63 }, { color: "clear", location: 1 },
    ],
  },
  accountArrivalEdge: "rgba(148,100,66,0.6)",
  selectionBackground: "#493C32", selectionForeground: "#F3EFE7",
  // 状态提示独立于品牌强调色和次级文字色。
  statusSuccess: "#657A58", statusDanger: "#A63E36",
  statusNeutral: "#7A695A", statusActive: "#AC5938",
}

export const darkTheme: RelayTheme = {
  navigationSurface: "rgba(48,44,38,0.68)", navigationForeground: "#BDAF9D",
  navigationSelectedSurface: "rgba(65,57,47,0.85)", navigationSelectedForeground: "#E2A27B",
  navigationBorder: "rgba(239,215,177,0.17)", navigationShadow: "rgba(0,0,0,0.26)",
  modalMaterial: "ultraThinMaterial",
  background: "#26231F", surface: "#302C26", surfaceRecessed: "#3B342B",
  sidebarGradientStart: "#2D2923",
  surfaceHighlight: "rgba(239,215,177,0.13)", surfaceShadow: "rgba(0,0,0,0.14)",
  textPrimary: "#E8DFCF", textSecondary: "#B1A18F", iconSecondary: "#B1A18F",
  textAccent: "#E2A27B", dangerWash: "rgba(243,162,148,0.10)", scrim: "rgba(0,0,0,0.6)",
  // 深色纸面避免黑槽，以微弱暖反光呈现凹陷。
  paperCreaseDepth: 5, paperCreaseProfile: [0.38, 0.50, 0.80],
  paperCreaseShadow: "rgba(17,13,9,0.16)", paperCreaseHighlight: "rgba(239,215,177,0.045)",
  border: "rgba(214,185,144,0.16)", accent: "#E2A27B",
  actionPrimaryBackground: "#E2A27B", actionPrimaryForeground: "#3A271C",
  actionSecondaryBackground: "#3B342B", actionSecondaryForeground: "#E8DFCF",
  actionDisabledBackground: "#4B4237", actionDisabledForeground: "#E8DFCF",
  accountSelectedSurface: "#393229", accountSelectedBorder: "#BD8B68", accountSelectedHalo: "rgba(226,162,123,0.16)",
  accountSurfaceShade: "#2B2823", accountSurfaceShadow: "rgba(0,0,0,0.22)",
  accountArrivalEdge: "rgba(226,162,123,0.5)",
  selectionBackground: "#E8DFCF", selectionForeground: "#26231F",
  statusSuccess: "#A9BD95", statusDanger: "#F3A294",
  statusNeutral: "#B1A18F", statusActive: "#E2A27B",
}

export const themes = { light: lightTheme, dark: darkTheme } as const
export const ThemeContext = createContext<RelayTheme>()
export const useTheme = (): RelayTheme => useContext(ThemeContext)
export const savedAppearance = (): Appearance => {
  const value = Storage.get<string>("relay_appearance")
  return value === "light" || value === "dark" ? value : "system"
}
