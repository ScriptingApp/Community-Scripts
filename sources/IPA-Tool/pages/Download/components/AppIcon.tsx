import { Image, ZStack, useMemo } from "scripting"
import { AppArtworkBadge } from "../../../components/AppArtworkBadge"
import CachedAppArtwork from "../../../components/CachedAppArtwork"
import { tr } from "../../../localization"

export const getDownloadIconUrl = (icon?: string | null) =>
  icon && /^https?:\/\//i.test(icon) ? icon : undefined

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
      <AppArtworkBadge text={tr("TF")} accessibilityLabel={tr("TestFlight 安装包")} />
    </ZStack>
  ) : image
}
