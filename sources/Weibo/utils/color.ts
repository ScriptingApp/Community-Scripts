import { Color, useColorScheme } from "scripting"

export function dynamicColor(lightColor: Color, darkColor: Color) {
  const colorScheme = useColorScheme()
  const color = colorScheme === "light" ? lightColor : darkColor
  return color
}
