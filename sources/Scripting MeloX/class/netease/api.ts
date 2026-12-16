import { isCompatibilityError, neteaseClient, NeteaseAPIError } from "./client"
import { parseLyrics } from "./lyrics"
import {
  AccountProfile,
  LyricLine,
  MusicQuality,
  NeteaseAlbum,
  NeteaseArtist,
  NeteasePlaylist,
  NeteaseSong,
  PlaybackSource,
  QUALITY_BITRATE,
  SEARCH_TYPE,
  SearchKind,
} from "./types"
import { settings } from "../settings"

function artistsOf(item: any): string[] {
  const list = item.ar || item.artists || item.artist || []
  if (Array.isArray(list)) {
    return list.map((a: any) => (typeof a === "string" ? a : a?.name)).filter(Boolean)
  }
  if (typeof list === "string") return [list]
  if (list?.name) return [list.name]
  return []
}

function coverOf(item: any): string | undefined {
  const raw =
    item.al?.picUrl ||
    item.album?.picUrl ||
    item.picUrl ||
    item.coverImgUrl ||
    item.img1v1Url ||
    item.blurPicUrl
  if (!raw) return undefined
  return String(raw).replace("http://", "https://")
}

export function mapSong(item: any): NeteaseSong {
  return {
    id: Number(item.id),
    name: item.name || item.songName || "未知歌曲",
    artists: artistsOf(item),
    album: item.al?.name || item.album?.name || item.albumName || "未知专辑",
    durationMs: Number(item.dt || item.duration || 0),
    coverUrl: coverOf(item),
    fee: item.fee,
  }
}

export function mapPlaylist(item: any): NeteasePlaylist {
  return {
    id: Number(item.id),
    name: item.name || "未命名歌单",
    coverUrl: coverOf(item),
    trackCount: item.trackCount ?? item.tracks?.length,
    playCount: item.playCount,
    creator: item.creator?.nickname || item.creator?.name,
    creatorId: item.creator?.userId != null ? Number(item.creator.userId) : (item.userId != null ? Number(item.userId) : undefined),
    description: item.description,
    subscribed: typeof item.subscribed === "boolean" ? item.subscribed : undefined,
  }
}

export function mapAlbum(item: any): NeteaseAlbum {
  return {
    id: Number(item.id),
    name: item.name || "未知专辑",
    artist: artistsOf(item).join(" / ") || item.artist?.name || "未知艺人",
    coverUrl: coverOf(item),
    size: item.size,
  }
}

export function mapArtist(item: any): NeteaseArtist {
  return {
    id: Number(item.id),
    name: item.name || "未知艺人",
    coverUrl: coverOf(item),
    albumSize: item.albumSize,
    musicSize: item.musicSize,
  }
}

function secureUrl(url: string): string {
  return url.replace(/^http:\/\//, "https://")
}

class NeteaseAPI {
  async search(keywords: string, kind: SearchKind = "songs", limit = 30, offset = 0) {
    const type = SEARCH_TYPE[kind]
    const q = keywords.trim()
    if (!q) {
      return {
        songs: [] as NeteaseSong[],
        albums: [] as NeteaseAlbum[],
        artists: [] as NeteaseArtist[],
        playlists: [] as NeteasePlaylist[],
        songCount: 0,
        playlistCount: 0,
      }
    }

    const parse = (response: any) => {
      const result = response?.result || response?.data || {}
      return {
        songs: (result.songs || []).map(mapSong) as NeteaseSong[],
        albums: (result.albums || []).map(mapAlbum) as NeteaseAlbum[],
        artists: (result.artists || []).map(mapArtist) as NeteaseArtist[],
        playlists: (result.playlists || []).map(mapPlaylist) as NeteasePlaylist[],
        songCount: result.songCount as number | undefined,
        playlistCount: result.playlistCount as number | undefined,
      }
    }

    const hasHits = (parsed: ReturnType<typeof parse>) =>
      parsed.songs.length +
        parsed.albums.length +
        parsed.artists.length +
        parsed.playlists.length >
      0
    const hasValidShape = (response: any) => {
      const result = response?.result || response?.data
      if (!result || typeof result !== "object") return false
      if (kind === "songs") return Array.isArray(result.songs) || Number.isFinite(result.songCount)
      if (kind === "albums") return Array.isArray(result.albums) || Number.isFinite(result.albumCount)
      if (kind === "artists") return Array.isArray(result.artists) || Number.isFinite(result.artistCount)
      return Array.isArray(result.playlists) || Number.isFinite(result.playlistCount)
    }

    // Prefer cloudsearch (more reliable on modern clients), then legacy search/get,
    // then weapi. First non-throwing response with hits wins; last error rethrown.
    const attempts: Array<() => Promise<any>> = [
      () =>
        neteaseClient.eapi("/api/cloudsearch/pc", {
          s: q,
          type,
          limit,
          offset,
          total: true,
        }),
      () =>
        neteaseClient.eapi("/api/search/get", {
          s: q,
          type,
          limit,
          offset,
        }),
      () =>
        neteaseClient.weapi("/api/cloudsearch/get/web", {
          s: q,
          type,
          limit,
          offset,
          total: true,
        }),
      () =>
        neteaseClient.weapi("/api/search/get", {
          s: q,
          type,
          limit,
          offset,
        }),
    ]

    let lastError: unknown = null
    let lastEmpty = parse({})
    for (const run of attempts) {
      try {
        const response = await run()
        const parsed = parse(response)
        if (hasHits(parsed) || hasValidShape(response)) {
          // An empty result is accepted only when the endpoint returned the
          // expected shape, not merely a generic code=200 envelope.
          return parsed
        }
        lastEmpty = parsed
      } catch (e) {
        if (!isCompatibilityError(e)) throw e
        lastError = e
      }
    }
    if (lastError) throw lastError
    return lastEmpty
  }

  async recommendedPlaylists(limit = 12): Promise<NeteasePlaylist[]> {
    const response = await neteaseClient.eapi("/api/personalized/playlist", {
      limit,
      total: true,
      n: 1000,
    })
    return (response.result || []).map(mapPlaylist)
  }

  async highqualityPlaylists(limit = 30, cat = "全部"): Promise<NeteasePlaylist[]> {
    const response = await neteaseClient.eapi("/api/playlist/highquality/list", {
      cat,
      limit,
      lasttime: 0,
      total: true,
    })
    return (response.playlists || response.data || []).map(mapPlaylist)
  }

  async toplists(): Promise<NeteasePlaylist[]> {
    const response = await neteaseClient.eapi("/api/toplist")
    return (response.list || []).map(mapPlaylist)
  }

  /**
   * Mix personalized + highquality + toplist sources, then shuffle for variety
   * every time the discover page reloads.
   */
  async variedRecommendedPlaylists(limit = 12): Promise<NeteasePlaylist[]> {
    const results = await Promise.allSettled([
      this.recommendedPlaylists(Math.max(limit * 2, 24)),
      this.highqualityPlaylists(Math.max(limit * 2, 24)),
      this.toplists(),
    ])

    const byId = new Map<number, NeteasePlaylist>()
    for (const result of results) {
      if (result.status !== "fulfilled") continue
      for (const playlist of result.value) {
        if (!playlist?.id || byId.has(playlist.id)) continue
        byId.set(playlist.id, playlist)
      }
    }

    const pool = Array.from(byId.values())
    if (pool.length === 0) {
      const failures = results.filter((result) => result.status === "rejected")
      if (failures.length === results.length) {
        throw (failures[0] as PromiseRejectedResult).reason
      }
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[pool[i], pool[j]] = [pool[j], pool[i]]
    }
    return pool.slice(0, limit)
  }

  async newAlbums(limit = 12): Promise<NeteaseAlbum[]> {
    const response = await neteaseClient.eapi("/api/album/new", {
      limit,
      offset: 0,
      total: true,
      area: "ALL",
    })
    return (response.albums || []).map(mapAlbum)
  }

  async playlistDetail(id: number, trackLimit = 100): Promise<{ playlist: NeteasePlaylist; tracks: NeteaseSong[] }> {
    const n = Math.min(Math.max(trackLimit, 0), 1000)
    const response = await neteaseClient.eapi("/api/v6/playlist/detail", {
      id,
      n,
      s: 8,
    })
    const playlist = mapPlaylist(response.playlist || { id, name: "歌单" })
    let tracks: NeteaseSong[] = (response.playlist?.tracks || []).map(mapSong)

    // Some responses only return track ids; hydrate when needed.
    if (tracks.length === 0) {
      const ids: number[] = (response.playlist?.trackIds || [])
        .slice(0, n)
        .map((t: any) => Number(t.id))
        .filter(Boolean)
      if (ids.length > 0) {
        tracks = await this.songDetails(ids)
      }
    }
    return { playlist, tracks }
  }

  async albumDetail(id: number): Promise<{ album: NeteaseAlbum; songs: NeteaseSong[] }> {
    const response = await neteaseClient.eapi("/api/v1/album/" + id, { id })
    // endpoint path form varies; fallback to detail style
    const albumRaw = response.album || response.playlist || { id, name: "专辑" }
    const songs = (response.songs || response.album?.songs || []).map(mapSong)
    return { album: mapAlbum(albumRaw), songs }
  }

  async albumDetailSafe(id: number): Promise<{ album: NeteaseAlbum; songs: NeteaseSong[] }> {
    try {
      return await this.albumDetail(id)
    } catch (error) {
      if (!isCompatibilityError(error)) throw error
      const response = await neteaseClient.eapi("/api/album/v3/detail", {
        id,
        s: 0,
      })
      return {
        album: mapAlbum(response.album || { id, name: "专辑" }),
        songs: (response.songs || []).map(mapSong),
      }
    }
  }

  async artistDetail(id: number): Promise<{ artist: NeteaseArtist; songs: NeteaseSong[]; albums: NeteaseAlbum[] }> {
    const top = await neteaseClient.eapi("/api/v1/artist/" + id, { id })
    const artist = mapArtist(top.artist || { id, name: "艺人" })
    const songs = (top.hotSongs || []).map(mapSong)
    let albums: NeteaseAlbum[] = []
    try {
      const albumRes = await neteaseClient.eapi("/api/artist/albums/" + id, {
        limit: 20,
        offset: 0,
      })
      albums = (albumRes.hotAlbums || albumRes.albums || []).map(mapAlbum)
    } catch (error) {
      // Albums are secondary content, but auth/rate-limit/server failures must
      // remain visible instead of masquerading as an artist with no albums.
      if (!isCompatibilityError(error)) throw error
      albums = []
    }
    return { artist, songs, albums }
  }

  async songDetails(ids: number[]): Promise<NeteaseSong[]> {
    if (ids.length === 0) return []
    const response = await neteaseClient.eapi("/api/v3/song/detail", {
      c: JSON.stringify(ids.map((id) => ({ id }))),
    })
    return (response.songs || []).map(mapSong)
  }

  private qualityLadder(preferred?: MusicQuality): MusicQuality[] {
    const order: MusicQuality[] = ["lossless", "exhigh", "higher", "standard"]
    const start = order.indexOf(preferred ?? settings.getQuality())
    return start >= 0 ? order.slice(start) : order
  }

  private async fetchPlayerUrl(
    id: number,
    quality: MusicQuality,
    cookieOverride?: string,
  ): Promise<PlaybackSource | null> {
    const response = await neteaseClient.eapi(
      "/api/song/enhance/player/url",
      {
        ids: `["${id}"]`,
        br: QUALITY_BITRATE[quality],
      },
      cookieOverride ? { authenticated: true, cookieOverride } : {},
    )
    const source = (response.data || []).find((item: any) => Number(item.id) === id) || response.data?.[0]
    if (!source?.url) return null
    if (source.freeTrialInfo) return null
    return {
      songId: id,
      url: secureUrl(String(source.url)),
      bitrate: source.br || source.bitrate,
      format: source.type || source.format || "mp3",
    }
  }

  async playbackSource(
    id: number,
    quality?: MusicQuality,
    authSnapshot?: { token: string; cookie: string; loggedIn: boolean },
  ): Promise<PlaybackSource> {
    const ladder = this.qualityLadder(quality)
    for (const level of ladder) {
      const source = await this.fetchPlayerUrl(id, level, authSnapshot?.cookie)
      if (source) return source
    }

    // Anonymous outer URL is a last-resort stream for unauthenticated sessions.
    if (!(authSnapshot?.loggedIn ?? settings.isLoggedIn())) {
      return {
        songId: id,
        url: `https://music.163.com/song/media/outer/url?id=${id}.mp3`,
        format: "mp3",
      }
    }

    throw new NeteaseAPIError(
      (authSnapshot?.loggedIn ?? settings.isLoggedIn())
        ? "当前歌曲无法播放（可能需要 VIP / 无版权 / 链接失效）"
        : "当前歌曲没有可用播放地址，请先登录或换一首试试",
    )
  }

  async downloadSource(id: number, quality?: MusicQuality): Promise<PlaybackSource> {
    const ladder = this.qualityLadder(quality)
    for (const level of ladder) {
      const response = await neteaseClient.eapi("/api/song/enhance/download/url", {
        id,
        br: QUALITY_BITRATE[level],
      })
      const source = response.data
      if (source?.url && !source.freeTrialInfo) {
        return {
          songId: id,
          url: secureUrl(String(source.url)),
          bitrate: source.br || source.bitrate,
          format: source.type || source.format || "mp3",
        }
      }
    }
    return this.playbackSource(id, quality)
  }

  async lyrics(id: number): Promise<LyricLine[]> {
    try {
      const response = await neteaseClient.eapi("/api/song/lyric/v1", {
        id,
        cp: false,
        tv: 0,
        lv: 0,
        rv: 0,
        kv: 0,
        yv: 0,
        ytv: 0,
        yrv: 0,
      })
      return parseLyrics({
        yrc: response.yrc?.lyric,
        lrc: response.lrc?.lyric,
        translatedYrc: response.ytlrc?.lyric,
        translatedLrc: response.tlyric?.lyric,
      })
    } catch (error) {
      if (!isCompatibilityError(error)) throw error
      const response = await neteaseClient.eapi("/api/song/lyric", {
        id,
        tv: -1,
        lv: -1,
        rv: -1,
        kv: -1,
        _nmclfl: 1,
      })
      return parseLyrics({
        lrc: response.lrc?.lyric,
        translatedLrc: response.tlyric?.lyric,
      })
    }
  }

  async dailySongs(): Promise<NeteaseSong[]> {
    const response = await neteaseClient.eapi("/api/v3/discovery/recommend/songs", {}, { authenticated: true })
    return (response.data?.dailySongs || []).map(mapSong)
  }

  async accountProfile(cookieOverride?: string): Promise<AccountProfile> {
    const options = { authenticated: true, cookieOverride }
    try {
      const response = await neteaseClient.eapi("/api/w/nuser/account/get", {}, options)
      if (response.profile) {
        return {
          userId: Number(response.profile.userId),
          nickname: response.profile.nickname,
          avatarUrl: response.profile.avatarUrl?.replace("http://", "https://"),
        }
      }
    } catch (error) {
      if (!isCompatibilityError(error)) throw error
      // Only explicit endpoint/protocol mismatch may try the legacy path.
    }
    const response = await neteaseClient.eapi("/api/nuser/account/get", {}, options)
    if (!response.profile) throw new NeteaseAPIError("未登录", 301)
    return {
      userId: Number(response.profile.userId),
      nickname: response.profile.nickname,
      avatarUrl: response.profile.avatarUrl?.replace("http://", "https://"),
    }
  }

  async likedSongIDs(uid: number): Promise<number[]> {
    const response = await neteaseClient.eapi(
      "/api/song/like/get",
      { uid },
      { authenticated: true },
    )
    return (response.ids || []).map((id: any) => Number(id))
  }

  async userPlaylists(userId: number, limit = 100): Promise<NeteasePlaylist[]> {
    const response = await neteaseClient.eapi(
      "/api/user/playlist",
      { uid: userId, limit, offset: 0 },
      { authenticated: true },
    )
    return (response.playlist || []).map(mapPlaylist)
  }

  async setSongLiked(id: number, like: boolean): Promise<void> {
    await neteaseClient.eapi(
      "/api/song/like",
      { trackId: id, like, time: 0 },
      { authenticated: true },
    )
  }

  async recentSongs(limit = 100): Promise<NeteaseSong[]> {
    const response = await neteaseClient.eapi(
      "/api/v1/play/record",
      { uid: settings.getProfile()?.userId, type: 1 },
      { authenticated: true },
    )
    const week = response.weekData || response.allData || []
    return week
      .slice(0, limit)
      .map((item: any) => mapSong(item.song || item))
  }

  /**
   * Personal FM (私人漫游) — an endless personalized radio stream.
   *
   * `explore` leans towards unfamiliar songs, `familiar` towards ones the
   * account already knows. Returns one batch; call again to extend the queue.
   */
  async personalFM(limit = 30, mode: "explore" | "familiar" = "explore"): Promise<NeteaseSong[]> {
    const response = await neteaseClient.eapi(
      "/api/v1/radio/get",
      {
        mode: mode === "familiar" ? "FAMILIAR" : "EXPLORE",
        limit: Math.max(1, Math.min(50, Math.floor(limit))),
      },
      { authenticated: true },
    )
    return (response.data || [])
      .map((item: any) => mapSong(item))
      .filter((song: NeteaseSong) => song.id > 0)
  }

  /**
   * Heart mode (心动模式) — an infinite mix seeded from one liked song inside a
   * playlist. The endpoint returns bare ids, so details are fetched separately
   * and restored to the server's ordering (which encodes the recommendation).
   */
  async heartModeSongs(playlistId: number, seedSongId: number): Promise<NeteaseSong[]> {
    const response = await neteaseClient.eapi(
      "/api/playmode/intelligence/list",
      {
        songId: seedSongId,
        type: "fromPlayOne",
        playlistId,
        startMusicId: seedSongId,
        count: 1,
      },
      { authenticated: true },
    )
    const ids: number[] = (response.data || [])
      .map((item: any) => Number(item?.songInfo?.id ?? item?.id))
      .filter((id: number) => Number.isFinite(id) && id > 0)
    if (ids.length === 0) return []
    const details = await this.songDetails(ids)
    const byId = new Map(details.map((song) => [song.id, song]))
    return ids
      .map((id) => byId.get(id))
      .filter((song): song is NeteaseSong => song != null)
  }

  /**
   * Submit a playback log entry. NetEase's recent-play list and its
   * recommendation signals are both fed from this endpoint, so a client that
   * never reports is invisible to the server no matter how much it plays.
   *
   * Uses a dedicated log domain and a desktop client profile — the standard
   * interface host and the iPhone header profile are both rejected here.
   */
  private async submitPlaybackLog(action: string, fields: Record<string, unknown>): Promise<void> {
    await neteaseClient.eapi(
      "/api/feedback/weblog",
      { logs: JSON.stringify([{ action, json: fields }]) },
      {
        authenticated: true,
        domain: "https://clientlog.music.163.com",
        osProfile: "osx",
      },
    )
  }

  /**
   * Report that playback of a song started. This is the event that populates
   * the account's recent-play list.
   */
  async reportPlayStart(songId: number, sourceId = 0): Promise<void> {
    await this.submitPlaybackLog("startplay", {
      id: String(songId),
      type: "song",
      mainsite: "1",
      mainsiteWeb: "1",
      content: `id=${sourceId}`,
    })
  }

  /**
   * Report how long a song was actually listened to, when leaving it.
   * `seconds` should be the whole track duration for a natural finish.
   */
  async reportPlayEnd(songId: number, seconds: number, sourceId = 0): Promise<void> {
    const safeSeconds = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : 0
    await this.submitPlaybackLog("play", {
      download: 0,
      end: "playend",
      id: songId,
      sourceId,
      time: String(safeSeconds),
      type: "song",
      wifi: 0,
      source: "list",
      mainsite: "1",
      mainsiteWeb: "1",
      content: `id=${sourceId}`,
    })
  }

  /** Subscribe (collect) or unsubscribe a playlist. */
  async subscribePlaylist(id: number, subscribe: boolean): Promise<void> {
    const uri = subscribe ? "/api/playlist/subscribe" : "/api/playlist/unsubscribe"
    await neteaseClient.eapi(uri, { id }, { authenticated: true })
  }

  /** Playlists created by the given user (excludes ones they only subscribed to). */
  async createdPlaylists(userId: number, limit = 100): Promise<NeteasePlaylist[]> {
    const all = await this.userPlaylists(userId, limit)
    return all.filter((p) => p.creatorId == null || p.creatorId === userId)
  }

  /** Add songs to, or remove songs from, one of the user's own playlists. */
  async manipulatePlaylistTracks(
    playlistId: number,
    songIds: number[],
    add: boolean,
  ): Promise<void> {
    if (songIds.length === 0) return
    await neteaseClient.eapi(
      "/api/playlist/manipulate/tracks",
      {
        op: add ? "add" : "del",
        pid: playlistId,
        trackIds: JSON.stringify(songIds),
        imme: "true",
      },
      { authenticated: true },
    )
  }

  /** Hot / recommended artists for the discover page. */
  async topArtists(limit = 12): Promise<NeteaseArtist[]> {
    const response = await neteaseClient.eapi("/api/artist/top", {
      limit,
      offset: 0,
      total: true,
    })
    return (response.artists || []).map(mapArtist)
  }

  /**
   * The user's personal cloud-disk songs (云盘）— tracks they uploaded to
   * NetEase Cloud Music's cloud storage. Requires login (MUSIC_U cookie).
   */
  async cloudDisk(limit = 200, offset = 0): Promise<{ songs: NeteaseSong[]; total: number; hasMore: boolean }> {
    const response = await neteaseClient.eapi(
      "/api/v1/cloud/get",
      { limit, offset },
      { authenticated: true },
    )
    const data: any[] = response.data || []
    const songs = data.map((item) => {
      const base = item.simpleSong || item.song || {}
      return mapSong({
        ...base,
        id: base.id ?? item.songId,
        name: base.name || item.songName || item.fileName || "未知曲目",
        artist: base.ar || base.artists || item.artist,
        albumName: base.al?.name || base.album?.name || item.album,
      })
    })
    return {
      songs,
      total: Number(response.count ?? songs.length),
      hasMore: Boolean(response.hasMore),
    }
  }
}

export const neteaseAPI = new NeteaseAPI()
