import { Text, VStack, useColorScheme } from "scripting"
import type { ColorScheme, Color } from "scripting"
import useDynamicColor from "../hooks/useDynamicColor"

const HelloWorld = () => {
  const colorScheme = useColorScheme()
  const color = useDynamicColor("systemBlue", "systemRed")
  return (
    <VStack>
      <Text
        foregroundStyle={color}
      >Hello World</Text>
    </VStack>
  )
}

export default HelloWorld