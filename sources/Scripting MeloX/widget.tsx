import { Path, Widget } from "scripting"
import { sessionGet } from "./class/session_store"
import { LargeWidget } from "./widget/large"
import { MediumWidget } from "./widget/medium"
import { SmallWidget } from "./widget/small"
import { NowPlayingData, WidgetPlayMode } from "./widget/types"

const PLAY_MODES: WidgetPlayMode[] = ["sequential", "repeat-all", "repeat-one", "shuffle"]

function filterWidgetCoverPath(path: string): string {
  if (!path) return ""
  // Home Screen widgets cannot read iCloud Drive or private Documents paths.
  if (path.includes("Mobile Documents") || path.includes("iCloud~")) return ""
  if (path.includes("/Documents/scripts/")) return ""

  try {
    const appGroup = FileManager.appGroupDocumentsDirectory
    if (appGroup && path.startsWith(appGroup)) return path
  } catch {
    // ignore
  }

  if (
    path.includes("AppGroup") ||
    path.includes("Group Containers") ||
    path.includes("widget-cover")
  ) {
    return path
  }
  return ""
}

function parsePlayMode(value: unknown): WidgetPlayMode | undefined {
  if (typeof value !== "string") return undefined
  return PLAY_MODES.includes(value as WidgetPlayMode) ? (value as WidgetPlayMode) : undefined
}

function safeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9._-]/g, "_")
}

function candidateCoverPaths(rawPath: string, trackId: string): string[] {
  const out: string[] = []
  const filtered = filterWidgetCoverPath(rawPath)
  if (filtered) out.push(filtered)

  if (trackId) {
    try {
      const appGroup = FileManager.appGroupDocumentsDirectory
      const id = safeId(trackId)
      out.push(Path.join(appGroup, "Scripting MeloX", "widget-cover", `${id}.jpg`))
      out.push(Path.join(appGroup, "Scripting MeloX", "cover", `${id}.jpg`))
    } catch {
      // ignore
    }
  }

  return out
}

function resolveCoverPath(rawPath: string, trackId: string): string {
  for (const path of candidateCoverPaths(rawPath, trackId)) {
    try {
      if (UIImage.fromFile(path)) return path
    } catch {
      // continue
    }
  }

  // Prefer a filtered raw path even if the UIImage probe fails in this process.
  return filterWidgetCoverPath(rawPath)
}

function readNowPlaying(): NowPlayingData | null {
  try {
    // App Group file bus first (same path Home/script write), then Storage.
    const data = sessionGet<any>("melox_now_playing")
    if (!data || typeof data !== "object") return null

    const coverUrl = String(data.cover_url || "")
    const trackId = String(data.track_id || data.id || "")
    const coverPath = resolveCoverPath(String(data.cover_path || ""), trackId)

    return {
      track_id: trackId || undefined,
      title: String(data.title || "未在播放"),
      artist: String(data.artist || "—"),
      album: data.album ? String(data.album) : undefined,
      cover_url: coverUrl,
      cover_path: coverPath,
      is_playing: Boolean(data.is_playing),
      can_prev: Boolean(data.can_prev),
      can_next: Boolean(data.can_next),
      play_mode: parsePlayMode(data.play_mode),
      is_vip: Boolean(data.is_vip),
    }
  } catch {
    return null
  }
}

function WidgetView() {
  const data = readNowPlaying()
  const family = Widget.family
  if (family === "systemSmall") return <SmallWidget data={data} />
  if (family === "systemLarge") return <LargeWidget data={data} />
  return <MediumWidget data={data} />
}

Widget.present(<WidgetView />)
