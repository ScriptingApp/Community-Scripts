import { RoundedRectangle, Text, ZStack } from "scripting"

export function AppArtworkBadge({ text, accessibilityLabel, size = "regular" }: {
  text: string
  accessibilityLabel: string
  size?: "regular" | "large"
}) {
  const large = size === "large"
  const height = large ? 26 : 22
  return (
    <ZStack frame={{ width: large ? 36 : 28, height }} offset={{ x: 3, y: 2 }}
      allowsHitTesting={false} accessibilityElement="ignore" accessibilityLabel={accessibilityLabel}>
      <RoundedRectangle cornerRadius={height / 2} fill="ultraThinMaterial"
        glassEffect={{ glass: UIGlass.regular(), shape: "capsule" }} />
      <Text font={large ? 14 : 12} fontWeight="black" italic kerning={-0.8}
        foregroundStyle={{ light: "#0055CC", dark: "#66B2FF" }}
        fixedSize offset={{ x: -0.5, y: 0 }}>{text}</Text>
    </ZStack>
  )
}
