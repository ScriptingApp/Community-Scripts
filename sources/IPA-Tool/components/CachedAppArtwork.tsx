import { Image } from "scripting"
import { useCachedAppIconImage } from "../hooks/useCachedAppIcon"

let placeholder: { light: UIImage; dark: UIImage } | undefined
const getPlaceholder = () => placeholder ??= {
  light: UIImage.fromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP49OX7fwAJlgPdyoYMHAAAAABJRU5ErkJggg==")!,
  dark: UIImage.fromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNQU9P6DwACYgF2CMWxfAAAAABJRU5ErkJggg==")!,
}

export default function CachedAppArtwork({ iconUrl, localImage, size, cornerRadius }: {
  iconUrl?: string | null
  localImage?: UIImage | null
  size: number
  cornerRadius: number
}) {
  const cachedImage = useCachedAppIconImage(localImage ? undefined : iconUrl)

  return (
    <Image
      image={localImage ?? cachedImage ?? getPlaceholder()}
      resizable
      frame={{ width: size, height: size }}
      clipShape={{ type: "rect", cornerRadius, style: "continuous" }}
      accessibilityHidden
    />
  )
}
