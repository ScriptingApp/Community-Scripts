import { database } from "./database"
import { trackFromNetease, Track } from "./models"
import { neteaseAPI } from "./netease/api"
import { settings } from "./settings"

export type HomeSlotKind = "daily" | "favorites" | "recent" | "cloud"

export type HomeSlotConfig = {
  kind: HomeSlotKind
}

export type HomeSlotLoadResult = {
  kind: HomeSlotKind
  title: string
  tracks: Track[]
  /** Empty-state copy when tracks.length === 0 */
  emptyMessage: string
  /** True when the slot needs login before it can load. */
  needsLogin: boolean
}

const STORAGE_KEY = "melox_home_slot"
const PREVIEW_LIMIT = 12

/** Visual order under the player: 日推 / 收藏 / 最近 / 云盘 */
export const HOME_SLOT_KIND_ORDER: HomeSlotKind[] = ["daily", "favorites", "recent", "cloud"]

export const HOME_SLOT_LABELS: Record<HomeSlotKind, string> = {
  daily: "每日推荐",
  favorites: "收藏",
  recent: "最近播放",
  cloud: "音乐云盘",
}

const DEFAULT_CONFIG: HomeSlotConfig = { kind: "recent" }

function isHomeSlotKind(value: unknown): value is HomeSlotKind {
  return value === "daily" || value === "favorites" || value === "recent" || value === "cloud"
}

export function readHomeSlotConfig(): HomeSlotConfig {
  try {
    const raw = Storage.get<Partial<HomeSlotConfig>>(STORAGE_KEY)
    if (raw && isHomeSlotKind(raw.kind)) return { kind: raw.kind }
  } catch {
    // fall through to default
  }
  return { ...DEFAULT_CONFIG }
}

export function writeHomeSlotConfig(config: HomeSlotConfig): void {
  Storage.set(STORAGE_KEY, { kind: config.kind })
}

export async function loadHomeSlot(
  config: HomeSlotConfig = readHomeSlotConfig(),
): Promise<HomeSlotLoadResult> {
  const kind = config.kind
  const title = HOME_SLOT_LABELS[kind]

  if (kind === "recent") {
    const tracks = (await database.getRecentTracks(PREVIEW_LIMIT)).slice(0, PREVIEW_LIMIT)
    return {
      kind,
      title,
      tracks,
      emptyMessage: "还没有播放记录，听几首就会出现在这里",
      needsLogin: false,
    }
  }

  if (kind === "favorites") {
    const tracks = (await database.getFavorites()).slice(0, PREVIEW_LIMIT)
    return {
      kind,
      title,
      tracks,
      emptyMessage: "还没有收藏，在播放页点红心即可",
      needsLogin: false,
    }
  }

  if (kind === "daily") {
    if (!settings.isLoggedIn()) {
      return {
        kind,
        title,
        tracks: [],
        emptyMessage: "登录网易云后可查看每日推荐",
        needsLogin: true,
      }
    }
    const songs = await neteaseAPI.dailySongs()
    const tracks = songs.slice(0, PREVIEW_LIMIT).map((song) => trackFromNetease(song))
    return {
      kind,
      title,
      tracks,
      emptyMessage: "今日暂无推荐，稍后再试",
      needsLogin: false,
    }
  }

  // cloud
  if (!settings.isLoggedIn()) {
    return {
      kind,
      title,
      tracks: [],
      emptyMessage: "登录网易云后可查看音乐云盘",
      needsLogin: true,
    }
  }
  const disk = await neteaseAPI.cloudDisk(PREVIEW_LIMIT, 0)
  const tracks = disk.songs.slice(0, PREVIEW_LIMIT).map((song) => trackFromNetease(song))
  return {
    kind,
    title,
    tracks,
    emptyMessage: disk.total === 0 ? "云盘还是空的，去网易云上传几首吧" : "暂无云盘曲目",
    needsLogin: false,
  }
}
