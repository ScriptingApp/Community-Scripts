export type WidgetPlayMode = "sequential" | "repeat-all" | "repeat-one" | "shuffle"

export type NowPlayingData = {
  track_id?: string
  title: string
  artist: string
  album?: string
  cover_url: string
  cover_path: string
  is_playing: boolean
  can_prev: boolean
  can_next: boolean
  play_mode?: WidgetPlayMode
  /** NetEase VIP / paid track badge for widget title row. */
  is_vip?: boolean
}
