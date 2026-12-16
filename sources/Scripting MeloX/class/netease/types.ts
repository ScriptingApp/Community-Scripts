export type NeteaseSong = {
  id: number
  name: string
  artists: string[]
  album: string
  durationMs: number
  coverUrl?: string
  fee?: number
}

export type NeteasePlaylist = {
  id: number
  name: string
  coverUrl?: string
  trackCount?: number
  playCount?: number
  creator?: string
  creatorId?: number
  description?: string
  subscribed?: boolean
}

export type NeteaseAlbum = {
  id: number
  name: string
  artist: string
  coverUrl?: string
  size?: number
}

export type NeteaseArtist = {
  id: number
  name: string
  coverUrl?: string
  albumSize?: number
  musicSize?: number
}

export type PlaybackSource = {
  url: string
  bitrate?: number
  format?: string
  songId: number
}

export type LyricSyllable = {
  text: string
  /** Absolute position on the song timeline. */
  startMs: number
  endMs: number
  /** Third YRC marker field, retained for forward compatibility. */
  metadata?: string
  /** Unmodified first marker number, before relative-time normalization. */
  rawStartMs?: number
  /** Per-syllable transliteration, when the source provides word-level romaji. */
  romanization?: string
}

/**
 * Vocal role for a line. TTML sources distinguish duet parts; single-voice
 * sources leave this undefined and render left aligned as before.
 */
export type LyricAgent = "primary" | "secondary" | "chorus"

export type LyricLine = {
  /** Seconds compatibility field used by the existing player and seek UI. */
  time: number
  /** Integer-millisecond authoritative timeline. */
  startMs: number
  durationMs?: number
  /** Authoritative line end when the source states one (TTML/YRC). */
  endMs?: number
  text: string
  syllables: LyricSyllable[]
  /** Official YRC timing or a deterministic line-level estimate. */
  timingSource?: "official" | "estimated"
  translation?: string
  romanization?: string
  /** Harmony/background line that renders smaller and dimmer beside its host. */
  isBackground?: boolean
  /** Singer role for duet layout. */
  agent?: LyricAgent
  kind: "lyric" | "credit"
}

export type AccountProfile = {
  userId: number
  nickname: string
  avatarUrl?: string
}

export type MusicQuality = "standard" | "higher" | "exhigh" | "lossless"

export const QUALITY_BITRATE: Record<MusicQuality, number> = {
  standard: 128000,
  higher: 192000,
  exhigh: 320000,
  lossless: 999000,
}

export type SearchKind = "songs" | "albums" | "artists" | "playlists"

export const SEARCH_TYPE: Record<SearchKind, number> = {
  songs: 1,
  albums: 10,
  artists: 100,
  playlists: 1000,
}
