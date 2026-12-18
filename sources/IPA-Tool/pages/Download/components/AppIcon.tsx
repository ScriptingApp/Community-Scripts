import { Image, RoundedRectangle, Text, ZStack, useMemo } from "scripting"
import CachedAppArtwork from "../../../components/CachedAppArtwork"
import { tr } from "../../../localization"

export const getDownloadIconUrl = (icon?: string | null) =>
  icon && /^https?:\/\//i.test(icon) ? icon : undefined

function TestFlightBadge() {
  return (
    <ZStack frame={{ width: 28, height: 22 }} offset={{ x: 3, y: 2 }}
      allowsHitTesting={false} accessibilityElement="ignore" accessibilityLabel={tr("TestFlight 安装包")}>
      <RoundedRectangle cornerRadius={11} fill="ultraThinMaterial"
        glassEffect={{ glass: UIGlass.regular(), shape: "capsule" }} />
      <Text font={12} fontWeight="black" italic kerning={-0.8}
        foregroundStyle={{ light: "#0055CC", dark: "#66B2FF" }}
        fixedSize offset={{ x: -0.5, y: 0 }}>TF</Text>
    </ZStack>
  )
}

export default function AppIcon({ icon, tf = false }: {
  icon: string | null | undefined
  tf?: boolean
}) {
  const iconUrl = getDownloadIconUrl(icon)
  const localImage = useMemo(() => icon && !iconUrl ? UIImage.fromBase64String(icon) : null, [icon, iconUrl])
  const frame = { width: icon ? 60 : 55, height: 60 }

  const image = icon
    ? <CachedAppArtwork iconUrl={iconUrl} localImage={localImage} size={60} cornerRadius={16} />
    : <Image systemName="apple.logo" resizable frame={frame}
      clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }} />

  return tf ? (
    <ZStack alignment="bottomTrailing" frame={frame}>
      {image}
      <TestFlightBadge />
    </ZStack>
  ) : image
}
