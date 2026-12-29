import { Image } from "scripting"

export const swipeActionButtonStyle = {
  title: "",
  glassEffect: true,
} as const

const stackSwipeActionButtonStyle = {
  buttonStyle: "glass",
  buttonBorderShape: "circle",
  controlSize: "large",
} as const

export const stackSwipeActionAppearance = (systemName: string) => ({
  ...stackSwipeActionButtonStyle,
  label: <Image systemName={systemName} scaleEffect={1.25} />,
} as const)

export const stackDeleteSwipeAppearance = () => ({
  ...stackSwipeActionButtonStyle,
  buttonStyle: "glassProminent",
  tint: "systemRed",
  label: <Image systemName="trash" foregroundStyle="white" scaleEffect={1.25} />,
} as const)
