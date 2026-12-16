import { NeteaseSong } from "./netease/types"

export type Track = {
  id: string
  neteaseId: number
  title: string
  artist: string
  album: string
  duration: number
  coverUrl?: string
  audioUrl?: string
  isDownloaded: boolean
  fileSize?: number
  addedAt: number
  playCount: number
  lastPlayedAt?: number
  isFavorite: boolean
  provider: "netease"
  /** NetEase fee flag: 0 free, 1 VIP, 4 digital album, 8 free lossless trial, etc. */
  fee?: number
}

/** Whether this track should show a VIP badge in the UI. */
export function isVipTrack(track: Pick<Track, "fee"> | { fee?: number } | null | undefined): boolean {
  if (!track || track.fee == null) return false
  // Common NetEase VIP/paid fees: 1 VIP, 4 digital album paid, 8 lossless trial still often VIP-gated.
  return track.fee === 1 || track.fee === 4 || track.fee === 8
}

export type PlaylistLocal = {
  id: string
  name: string
  cover?: string
  createdAt: number
  updatedAt: number
  musicCount: number
}

export function trackIdFromNetease(id: number | string): string {
  return `netease:${id}`
}

export function neteaseIdFromTrackId(id: string): number | null {
  if (id.startsWith("netease:")) {
    const n = Number(id.slice("netease:".length))
    return Number.isFinite(n) ? n : null
  }
  const n = Number(id)
  return Number.isFinite(n) ? n : null
}

export function trackFromNetease(song: NeteaseSong, extras: Partial<Track> = {}): Track {
  return {
    id: trackIdFromNetease(song.id),
    neteaseId: song.id,
    title: song.name,
    artist: song.artists.join(" / ") || "未知艺人",
    album: song.album || "未知专辑",
    duration: Math.round((song.durationMs || 0) / 1000),
    coverUrl: song.coverUrl,
    audioUrl: extras.audioUrl,
    isDownloaded: extras.isDownloaded ?? false,
    fileSize: extras.fileSize,
    addedAt: extras.addedAt ?? Date.now(),
    playCount: extras.playCount ?? 0,
    lastPlayedAt: extras.lastPlayedAt,
    isFavorite: extras.isFavorite ?? false,
    provider: "netease",
    fee: song.fee ?? extras.fee,
  }
}
