import { Image, Rectangle, ZStack } from "scripting"
import { NowPlayingData } from "./types"

function isWidgetReadablePath(path: string | undefined | null): path is string {
  if (!path) return false
  if (path.includes("Mobile Documents") || path.includes("iCloud~")) return false
  if (path.includes("/Documents/scripts/")) return false

  try {
    const appGroup = FileManager.appGroupDocumentsDirectory
    if (appGroup && path.startsWith(appGroup)) return true
  } catch {
    // fall through
  }

  return (
    path.includes("AppGroup") ||
    path.includes("Group Containers") ||
    path.includes("widget-cover")
  )
}

function loadLocalCover(path: string | undefined | null): UIImage | null {
  if (!isWidgetReadablePath(path)) return null
  try {
    // UIImage.fromFile is more reliable than filePath in widget timelines.
    return UIImage.fromFile(path)
  } catch {
    return null
  }
}

/**
 * Fixed-size art slot for widgets.
 * Always paints a neutral placeholder so black chrome never collapses the layout.
 */
export function CoverView({
  data,
  size,
  cornerRadius,
}: {
  data: NowPlayingData | null
  size: number
  cornerRadius?: number
}) {
  const radius = cornerRadius ?? Math.max(8, Math.round(size * 0.16))
  const coverUrl = (data?.cover_url || "").trim()
  const localImage = loadLocalCover(data?.cover_path)
  const shape = { type: "rect" as const, cornerRadius: radius }
  const frame = { width: size, height: size }

  let artwork: any = null
  if (localImage) {
    artwork = (
      <Image
        image={localImage}
        resizable={true}
        scaleToFill={true}
        frame={frame}
        clipShape={shape}
        widgetAccentedRenderingMode="fullColor"
      />
    )
  } else if (coverUrl.startsWith("http")) {
    artwork = (
      <Image
        imageUrl={coverUrl}
        resizable={true}
        scaleToFill={true}
        frame={frame}
        clipShape={shape}
        widgetAccentedRenderingMode="fullColor"
      />
    )
  } else if (isWidgetReadablePath(data?.cover_path)) {
    // Last resort: raw filePath (some widget runtimes accept this).
    artwork = (
      <Image
        filePath={data!.cover_path}
        resizable={true}
        scaleToFill={true}
        frame={frame}
        clipShape={shape}
        widgetAccentedRenderingMode="fullColor"
      />
    )
  }

  return (
    <ZStack frame={frame} clipShape={shape}>
      <Rectangle fill="rgba(255,255,255,0.14)" />
      <Image
        systemName="music.note"
        font={size * 0.34}
        foregroundStyle="rgba(255,255,255,0.45)"
      />
      {artwork}
    </ZStack>
  )
}
