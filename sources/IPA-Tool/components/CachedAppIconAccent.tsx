import { useCachedAppIconColors } from "../hooks/useCachedAppIcon"
import { AppIconAccentBackground } from "./AppIconStyle"

export default function CachedAppIconAccent({ iconUrl }: { iconUrl: string }) {
  const colors = useCachedAppIconColors(iconUrl)
  return colors.length ? <AppIconAccentBackground colors={colors} /> : null
}
