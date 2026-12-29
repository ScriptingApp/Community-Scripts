import { Image } from "scripting"

export const swipeActionButtonStyle = {
  title: "",
  glassEffect: true,
} as const

export const stackSwipeActionAppearance = (systemName: string) => ({
  buttonStyle: "glassProminent",
  buttonBorderShape: "circle",
  controlSize: "large",
  label: <Image systemName={systemName} font={17} foregroundStyle="white" frame={{ width: 20, height: 20 }} />,
} as const)
