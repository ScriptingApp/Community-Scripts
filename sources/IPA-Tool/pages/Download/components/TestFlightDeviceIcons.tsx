import { HStack, Image } from "scripting"
import { testFlightDeviceEnvironments, type TestFlightEnvironment } from "../../../types/TestFlightEnvironment"

const symbols = {
  iphone: { name: "iphone", label: "iPhone" },
  ipad: { name: "ipad", label: "iPad" },
  mac: { name: "laptopcomputer", label: "Mac" },
} as const

export default function TestFlightDeviceIcons({ devices }: { devices: readonly TestFlightEnvironment[] }) {
  const supported = testFlightDeviceEnvironments.filter(device => devices.includes(device))
  if (!supported.length) return null
  return (
    <HStack spacing={4} fixedSize={{ horizontal: true, vertical: false }} foregroundStyle="secondaryLabel">
      {supported.map(device => <Image key={device} systemName={symbols[device].name}
        font="caption" accessibilityLabel={symbols[device].label} />)}
    </HStack>
  )
}
