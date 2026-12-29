import { Image, type CommonViewProps } from "scripting"
import { useCachedAppIconImage } from "../hooks/useCachedAppIcon"

let placeholder: { light: UIImage; dark: UIImage } | undefined
const getPlaceholder = () => placeholder ??= {
  light: UIImage.fromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP49OX7fwAJlgPdyoYMHAAAAABJRU5ErkJggg==")!,
  dark: UIImage.fromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNQU9P6DwACYgF2CMWxfAAAAABJRU5ErkJggg==")!,
}

export default function CachedAppArtwork({ iconUrl, localImage, size, cornerRadius, overlay }: {
  iconUrl?: string | null
  localImage?: UIImage | null
  size: number
  cornerRadius: number
  overlay?: CommonViewProps["overlay"]
}) {
  const cachedImage = useCachedAppIconImage(localImage ? undefined : iconUrl)

  return (
    <Image
      image={localImage ?? cachedImage ?? getPlaceholder()}
      resizable
      frame={{ width: size, height: size }}
      clipShape={{ type: "rect", cornerRadius, style: "continuous" }}
      overlay={overlay}
      accessibilityHidden={!overlay}
    />
  )
}
