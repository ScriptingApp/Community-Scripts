import { Text } from "scripting"

/** Compact VIP mark used next to widget song titles. */
export function VipBadge() {
  return (
    <Text
      font="caption2"
      fontWeight="bold"
      foregroundStyle="rgba(236, 65, 65, 1.00)"
      padding={{ horizontal: 4, vertical: 1 }}
      background="rgba(236, 65, 65, 0.18)"
      clipShape={{ type: "rect", cornerRadius: 3 }}
      layoutPriority={1}
    >
      VIP
    </Text>
  )
}
