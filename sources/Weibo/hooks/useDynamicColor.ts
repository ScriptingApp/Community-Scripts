import { Color, useColorScheme } from "scripting";

export default function useDynamicColor(lightColor: Color, darkColor: Color) {
  const colorScheme = useColorScheme()
  const color = colorScheme === "light" ? lightColor : darkColor
  return color
}