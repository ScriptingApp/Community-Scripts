import { Image, RoundedRectangle, Text, ZStack, useMemo } from "scripting"
import type { CachedAppIcon } from "../../../hooks"
import AppIconPlaceholder from "../../../components/AppIconPlaceholder"
import { tr } from "../../../localization"

const b64toImage = (input: string) => UIImage.fromData(Data.fromBase64String(input)!)

const resolveIcon = (icon: string | null | undefined, appIcon?: CachedAppIcon) => {
  if (appIcon?.image) return { image: appIcon.image }
  if (!icon) return { systemName: "apple.logo" }
  return icon.startsWith("http") ? null : { image: b64toImage(icon)! }
}

function TestFlightBadge() {
  return (
    <ZStack frame={{ width: 28, height: 22 }} offset={{ x: 3, y: 2 }}
      allowsHitTesting={false} accessibilityElement="ignore" accessibilityLabel={tr("TestFlight 安装包")}>
      <RoundedRectangle cornerRadius={11} fill="ultraThinMaterial"
        glassEffect={{ glass: UIGlass.regular().interactive(false), shape: "capsule" }} />
      <Text font={12} fontWeight="black" italic kerning={-0.8}
        foregroundStyle={{ light: "#0055CC", dark: "#66B2FF" }}
        fixedSize offset={{ x: -0.5, y: 0 }}>TF</Text>
    </ZStack>
  )
}

export default function AppIcon({ icon, appIcon, tf = false }: {
  icon: string | null | undefined
  appIcon?: CachedAppIcon
  tf?: boolean
}) {
  const source = useMemo(() => resolveIcon(icon, appIcon), [icon, appIcon?.image])
  const frame = { width: source?.systemName ? 55 : 60, height: 60 }
  const clipShape = { type: "rect", cornerRadius: 16, style: "continuous" } as const

  const image = source ? (
    <Image {...source} resizable frame={frame} clipShape={clipShape} />
  ) : (
    <AppIconPlaceholder frame={frame} clipShape={clipShape} />
  )

  return tf ? (
    <ZStack alignment="bottomTrailing" frame={frame}>
      {image}
      <TestFlightBadge />
    </ZStack>
  ) : image
}
