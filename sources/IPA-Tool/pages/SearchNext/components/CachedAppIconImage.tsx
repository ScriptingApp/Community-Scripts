import { Image, Rectangle, type CommonViewProps } from "scripting"
import type { CachedAppIcon } from "../../../hooks"

type CachedAppIconImageProps = CommonViewProps & {
  icon: CachedAppIcon
  iconUrl?: string | null
  resizable?: boolean
}

export default function CachedAppIconImage({
  icon,
  iconUrl,
  frame,
  clipShape,
  ...props
}: CachedAppIconImageProps) {
  if (icon.image) {
    return (
      <Image
        image={icon.image}
        frame={frame}
        clipShape={clipShape}
        {...props}
      />
    )
  }

  if (iconUrl) {
    return (
      <Image
        imageUrl={iconUrl}
        frame={frame}
        clipShape={clipShape}
        {...props}
      />
    )
  }

  return <Rectangle fill="clear" frame={frame} accessibilityHidden />
}
