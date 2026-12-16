import { Text } from "scripting"
import { ACCENT } from "../../class/theme"

/** Compact VIP mark shown next to a track title across pages. */
export function VipBadge() {
  return (
    <Text
      font="caption2"
      bold={true}
      foregroundStyle={ACCENT}
      padding={{ horizontal: 4, vertical: 1 }}
      background="rgba(236,65,65,0.14)"
      clipShape={{ type: "rect", cornerRadius: 3 }}
    >
      VIP
    </Text>
  )
}
