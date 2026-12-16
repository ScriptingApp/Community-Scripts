import {
  Button,
  HStack,
  Image,
  List,
  NavigationLink,
  ProgressView,
  Script,
  Section,
  Spacer,
  Text,
  TextField,
  VStack,
  useEffect,
  useRef,
  useState,
} from "scripting"
import { database } from "../../class/database"
import { Track, trackFromNetease } from "../../class/models"
import { neteaseAPI } from "../../class/netease/api"
import {
  NeteaseAlbum,
  NeteaseArtist,
  NeteasePlaylist,
  NeteaseSong,
  SearchKind,
} from "../../class/netease/types"
import { player } from "../../class/player"
import { ACCENT } from "../../class/theme"
import { favorites } from "../../class/favorites"
import {
  addToPlaylistMenu,
  downloadTrackWithFeedback,
  enqueueTrackAsNext,
  trackQuickActions,
} from "../../class/track_actions"
import { AlbumDetailPage } from "../discover/album_detail"
import { PlaylistDetailPage } from "../discover/playlist_detail"
import { TrackRow } from "../components/track_row"
import { ArtistDetailPage } from "./artist_detail"

const PREVIEW_LIMIT = 10
const MORE_PAGE_SIZE = 30
const KIND_LABELS: Record<SearchKind, string> = {
  songs: "歌曲",
  albums: "专辑",
  artists: "艺人",
  playlists: "歌单",
}

type Bundle = {
  songs: NeteaseSong[]
  albums: NeteaseAlbum[]
  artists: NeteaseArtist[]
  playlists: NeteasePlaylist[]
}

/**
 * Unified online search: no scope/kind pickers, no local search.
 * First page shows ~10 items per category; "更多" opens a full list for that kind.
 */
export function SearchView(props?: { onExit?: () => void; showExit?: boolean }) {
  const showExit = props?.showExit ?? Script.env === "index"
  const exit = props?.onExit ?? (() => Script.minimize())

  const [keyword, setKeyword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searched, setSearched] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [bundle, setBundle] = useState<Bundle>({
    songs: [],
    albums: [],
    artists: [],
    playlists: [],
  })
  const searchGenerationRef = useRef(0)
  const keywordRef = useRef(keyword)
  keywordRef.current = keyword

  useEffect(() => {
    void database.getSearchHistory().then(setHistory).catch(() => setHistory([]))
  }, [])

  async function runSearch(raw?: string) {
    const q = (raw ?? keywordRef.current ?? "").trim()
    if (!q) {
      setError("请输入关键词")
      return
    }
    if (keyword !== q) setKeyword(q)

    const generation = ++searchGenerationRef.current
    setLoading(true)
    setError(null)
    setSearched(true)
    try {
      try {
        await database.addSearchHistory(q)
        const nextHistory = await database.getSearchHistory()
        if (generation !== searchGenerationRef.current) return
        setHistory(nextHistory)
      } catch {
        // best-effort
      }

      // Four typed requests in parallel — each limit is PREVIEW_LIMIT (not 40).
      // allSettled: one kind failing must not wipe the other three.
      const kinds: SearchKind[] = ["songs", "albums", "artists", "playlists"]
      const settled = await Promise.allSettled(
        kinds.map((k) => neteaseAPI.search(q, k, PREVIEW_LIMIT, 0)),
      )
      if (generation !== searchGenerationRef.current) return

      const empty: Bundle = { songs: [], albums: [], artists: [], playlists: [] }
      let anyOk = false
      let lastError: unknown = null
      const next: Bundle = { ...empty }
      settled.forEach((r, i) => {
        const k = kinds[i]
        if (r.status === "fulfilled") {
          anyOk = true
          const v = r.value
          if (k === "songs") next.songs = v.songs.slice(0, PREVIEW_LIMIT)
          else if (k === "albums") next.albums = v.albums.slice(0, PREVIEW_LIMIT)
          else if (k === "artists") next.artists = v.artists.slice(0, PREVIEW_LIMIT)
          else next.playlists = v.playlists.slice(0, PREVIEW_LIMIT)
        } else {
          lastError = r.reason
        }
      })
      if (!anyOk) throw lastError ?? new Error("搜索失败")
      setBundle(next)
    } catch (e) {
      if (generation === searchGenerationRef.current) setError(String(e))
    } finally {
      if (generation === searchGenerationRef.current) setLoading(false)
    }
  }

  function clearResults() {
    searchGenerationRef.current += 1
    setLoading(false)
    setSearched(false)
    setError(null)
    setBundle({ songs: [], albums: [], artists: [], playlists: [] })
  }

  const tracks = bundle.songs.map((s) => trackFromNetease(s))
  const showHistory = !loading && !searched && history.length > 0
  const emptyAll =
    searched &&
    !loading &&
    !error &&
    bundle.songs.length === 0 &&
    bundle.albums.length === 0 &&
    bundle.artists.length === 0 &&
    bundle.playlists.length === 0

  return (
    <List
      navigationTitle="搜索"
      listStyle="insetGroup"
      toolbar={
        showExit
          ? {
              topBarLeading: [
                <Button key="exit" title="退出" systemImage="xmark" action={exit} />,
              ],
            }
          : undefined
      }
      onSubmit={{
        triggers: "text",
        action: () => {
          void runSearch()
        },
      }}
    >
      <Section>
        <HStack spacing={10} alignment="center">
          <Image systemName="magnifyingglass" foregroundStyle="secondaryLabel" />
          <TextField
            title=" "
            value={keyword}
            onChanged={(value: string) => {
              setKeyword(value)
              keywordRef.current = value
              if (error) setError(null)
            }}
            prompt="搜索歌曲、歌单、艺人…"
            autofocus={true}
          />
          {keyword.length > 0 ? (
            <Button
              buttonStyle="plain"
              action={() => {
                setKeyword("")
                keywordRef.current = ""
                clearResults()
              }}
            >
              <Image systemName="xmark.circle.fill" foregroundStyle="tertiaryLabel" />
            </Button>
          ) : null}
          <Button
            buttonStyle="borderedProminent"
            tint={ACCENT}
            controlSize="small"
            action={() => {
              void runSearch()
            }}
          >
            <Text font="subheadline" fontWeight="semibold" foregroundStyle="white">
              搜索
            </Text>
          </Button>
        </HStack>
      </Section>

      {showHistory ? (
        <Section
          header={
            <HStack>
              <Text>最近</Text>
              <Spacer />
              <Button
                buttonStyle="plain"
                action={() => {
                  void database.clearSearchHistory().then(() => setHistory([]))
                }}
              >
                <Text font="caption" foregroundStyle="secondaryLabel">
                  清空
                </Text>
              </Button>
            </HStack>
          }
        >
          <HStack spacing={8}>
            {history.slice(0, 8).map((item) => (
              <Button
                key={item}
                buttonStyle="plain"
                action={() => {
                  setKeyword(item)
                  keywordRef.current = item
                  void runSearch(item)
                }}
              >
                <HStack
                  spacing={4}
                  padding={{ horizontal: 12, vertical: 7 }}
                  background="secondarySystemFill"
                  clipShape={{ type: "rect", cornerRadius: 14 }}
                >
                  <Image systemName="clock" font={11} foregroundStyle="secondaryLabel" />
                  <Text font="subheadline" lineLimit={1}>
                    {item}
                  </Text>
                </HStack>
              </Button>
            ))}
          </HStack>
        </Section>
      ) : null}

      {loading ? (
        <Section>
          <HStack spacing={10} padding={{ vertical: 8 }}>
            <ProgressView tint={ACCENT} />
            <Text foregroundStyle="secondaryLabel">搜索中…</Text>
          </HStack>
        </Section>
      ) : null}

      {error ? (
        <Section>
          <Text foregroundStyle={ACCENT}>{error}</Text>
        </Section>
      ) : null}

      {emptyAll ? (
        <Section>
          <Text foregroundStyle="secondaryLabel">未找到相关结果</Text>
        </Section>
      ) : null}

      {searched && !loading && tracks.length > 0 ? (
        <Section
          header={<Text>歌曲</Text>}
          footer={
            tracks.length >= PREVIEW_LIMIT ? (
              <NavigationLink
                destination={
                  <SearchMorePage kind="songs" keyword={keywordRef.current.trim()} />
                }
              >
                <Text font="subheadline" foregroundStyle={ACCENT}>
                  更多歌曲
                </Text>
              </NavigationLink>
            ) : undefined
          }
        >
          {tracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              onPlay={() => void player.play(track)}
              onDownload={() => {
                void downloadTrackWithFeedback(track)
              }}
              onFavorite={() => {
                void favorites.toggle(track)
              }}
              onAddToPlaylist={() => {
                void addToPlaylistMenu(track)
              }}
              onPlayNext={() => {
                void enqueueTrackAsNext(track)
              }}
              onMore={() => void trackQuickActions(track)}
            />
          ))}
        </Section>
      ) : null}

      {searched && !loading && bundle.albums.length > 0 ? (
        <Section
          header={<Text>专辑</Text>}
          footer={
            bundle.albums.length >= PREVIEW_LIMIT ? (
              <NavigationLink
                destination={
                  <SearchMorePage kind="albums" keyword={keywordRef.current.trim()} />
                }
              >
                <Text font="subheadline" foregroundStyle={ACCENT}>
                  更多专辑
                </Text>
              </NavigationLink>
            ) : undefined
          }
        >
          {bundle.albums.map((album) => (
            <NavigationLink
              key={`album-${album.id}`}
              destination={<AlbumDetailPage albumId={album.id} title={album.name} />}
            >
              <HStack spacing={12}>
                <Cover imageUrl={album.coverUrl} systemName="opticaldisc" />
                <VStack
                  alignment="leading"
                  spacing={2}
                  frame={{ maxWidth: "infinity", alignment: "leading" }}
                >
                  <Text lineLimit={1}>{album.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {album.artist}
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))}
        </Section>
      ) : null}

      {searched && !loading && bundle.artists.length > 0 ? (
        <Section
          header={<Text>艺人</Text>}
          footer={
            bundle.artists.length >= PREVIEW_LIMIT ? (
              <NavigationLink
                destination={
                  <SearchMorePage kind="artists" keyword={keywordRef.current.trim()} />
                }
              >
                <Text font="subheadline" foregroundStyle={ACCENT}>
                  更多艺人
                </Text>
              </NavigationLink>
            ) : undefined
          }
        >
          {bundle.artists.map((artist) => (
            <NavigationLink
              key={`artist-${artist.id}`}
              destination={<ArtistDetailPage artistId={artist.id} title={artist.name} />}
            >
              <HStack spacing={12}>
                <Cover imageUrl={artist.coverUrl} systemName="person.crop.circle" />
                <VStack
                  alignment="leading"
                  spacing={2}
                  frame={{ maxWidth: "infinity", alignment: "leading" }}
                >
                  <Text lineLimit={1}>{artist.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {artist.musicSize ? `${artist.musicSize} 首` : "艺人"}
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))}
        </Section>
      ) : null}

      {searched && !loading && bundle.playlists.length > 0 ? (
        <Section
          header={<Text>歌单</Text>}
          footer={
            bundle.playlists.length >= PREVIEW_LIMIT ? (
              <NavigationLink
                destination={
                  <SearchMorePage kind="playlists" keyword={keywordRef.current.trim()} />
                }
              >
                <Text font="subheadline" foregroundStyle={ACCENT}>
                  更多歌单
                </Text>
              </NavigationLink>
            ) : undefined
          }
        >
          {bundle.playlists.map((pl) => (
            <NavigationLink
              key={`pl-${pl.id}`}
              destination={<PlaylistDetailPage playlistId={pl.id} title={pl.name} />}
            >
              <HStack spacing={12}>
                <Cover imageUrl={pl.coverUrl} systemName="music.note.list" />
                <VStack
                  alignment="leading"
                  spacing={2}
                  frame={{ maxWidth: "infinity", alignment: "leading" }}
                >
                  <Text lineLimit={1}>{pl.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {pl.creator || "歌单"}
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))}
        </Section>
      ) : null}
    </List>
  )
}

/** Paged list for one search kind after tapping「更多」. */
function SearchMorePage({ kind, keyword }: { kind: SearchKind; keyword: string }) {
  const [items, setItems] = useState<Bundle>({
    songs: [],
    albums: [],
    artists: [],
    playlists: [],
  })
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const genRef = useRef(0)
  const offsetRef = useRef(0)
  const keywordRef = useRef(keyword)
  keywordRef.current = keyword

  async function load(reset: boolean) {
    const q = keywordRef.current.trim()
    if (!q) {
      setLoading(false)
      setError("缺少关键词")
      return
    }
    const gen = ++genRef.current
    const nextOffset = reset ? 0 : offsetRef.current
    if (reset) {
      setLoading(true)
      setError(null)
    } else {
      setLoadingMore(true)
    }
    try {
      const result = await neteaseAPI.search(q, kind, MORE_PAGE_SIZE, nextOffset)
      if (gen !== genRef.current) return
      const chunkSongs = result.songs
      const chunkAlbums = result.albums
      const chunkArtists = result.artists
      const chunkPlaylists = result.playlists
      const added =
        kind === "songs"
          ? chunkSongs.length
          : kind === "albums"
            ? chunkAlbums.length
            : kind === "artists"
              ? chunkArtists.length
              : chunkPlaylists.length

      setItems((prev) => {
        if (gen !== genRef.current) return prev
        if (reset) {
          return {
            songs: chunkSongs,
            albums: chunkAlbums,
            artists: chunkArtists,
            playlists: chunkPlaylists,
          }
        }
        return {
          songs: [...prev.songs, ...chunkSongs],
          albums: [...prev.albums, ...chunkAlbums],
          artists: [...prev.artists, ...chunkArtists],
          playlists: [...prev.playlists, ...chunkPlaylists],
        }
      })
      const newOffset = nextOffset + added
      offsetRef.current = newOffset
      setOffset(newOffset)
      setHasMore(added >= MORE_PAGE_SIZE)
    } catch (e) {
      if (gen === genRef.current) setError(String(e))
    } finally {
      if (gen === genRef.current) {
        setLoading(false)
        setLoadingMore(false)
      }
    }
  }

  useEffect(() => {
    offsetRef.current = 0
    void load(true)
  }, [kind, keyword])

  const tracks = items.songs.map((s) => trackFromNetease(s))
  const count =
    kind === "songs"
      ? tracks.length
      : kind === "albums"
        ? items.albums.length
        : kind === "artists"
          ? items.artists.length
          : items.playlists.length

  return (
    <List navigationTitle={KIND_LABELS[kind]} listStyle="insetGroup">
      {loading ? (
        <Section>
          <HStack spacing={10}>
            <ProgressView tint={ACCENT} />
            <Text foregroundStyle="secondaryLabel">加载中…</Text>
          </HStack>
        </Section>
      ) : null}

      {error ? (
        <Section>
          <Text foregroundStyle={ACCENT}>{error}</Text>
          <Button title="重试" tint={ACCENT} action={() => void load(true)} />
        </Section>
      ) : null}

      {!loading && !error && count === 0 ? (
        <Section>
          <Text foregroundStyle="secondaryLabel">没有更多结果</Text>
        </Section>
      ) : null}

      {!loading && kind === "songs" && tracks.length > 0 ? (
        <Section header={<Text>{count} 首</Text>}>
          {tracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              onPlay={() => void player.play(track)}
              onDownload={() => {
                void downloadTrackWithFeedback(track)
              }}
              onFavorite={() => {
                void favorites.toggle(track)
              }}
              onAddToPlaylist={() => {
                void addToPlaylistMenu(track)
              }}
              onPlayNext={() => {
                void enqueueTrackAsNext(track)
              }}
              onMore={() => void trackQuickActions(track)}
            />
          ))}
        </Section>
      ) : null}

      {!loading && kind === "albums" && items.albums.length > 0 ? (
        <Section header={<Text>{count} 张</Text>}>
          {items.albums.map((album) => (
            <NavigationLink
              key={`album-${album.id}`}
              destination={<AlbumDetailPage albumId={album.id} title={album.name} />}
            >
              <HStack spacing={12}>
                <Cover imageUrl={album.coverUrl} systemName="opticaldisc" />
                <VStack alignment="leading" spacing={2} frame={{ maxWidth: "infinity", alignment: "leading" }}>
                  <Text lineLimit={1}>{album.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {album.artist}
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))}
        </Section>
      ) : null}

      {!loading && kind === "artists" && items.artists.length > 0 ? (
        <Section header={<Text>{count} 位</Text>}>
          {items.artists.map((artist) => (
            <NavigationLink
              key={`artist-${artist.id}`}
              destination={<ArtistDetailPage artistId={artist.id} title={artist.name} />}
            >
              <HStack spacing={12}>
                <Cover imageUrl={artist.coverUrl} systemName="person.crop.circle" />
                <VStack alignment="leading" spacing={2} frame={{ maxWidth: "infinity", alignment: "leading" }}>
                  <Text lineLimit={1}>{artist.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {artist.musicSize ? `${artist.musicSize} 首` : "艺人"}
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))}
        </Section>
      ) : null}

      {!loading && kind === "playlists" && items.playlists.length > 0 ? (
        <Section header={<Text>{count} 个</Text>}>
          {items.playlists.map((pl) => (
            <NavigationLink
              key={`pl-${pl.id}`}
              destination={<PlaylistDetailPage playlistId={pl.id} title={pl.name} />}
            >
              <HStack spacing={12}>
                <Cover imageUrl={pl.coverUrl} systemName="music.note.list" />
                <VStack alignment="leading" spacing={2} frame={{ maxWidth: "infinity", alignment: "leading" }}>
                  <Text lineLimit={1}>{pl.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {pl.creator || "歌单"}
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))}
        </Section>
      ) : null}

      {!loading && hasMore && count > 0 ? (
        <Section>
          <Button
            title={loadingMore ? "加载中…" : "加载更多"}
            disabled={loadingMore}
            tint={ACCENT}
            action={() => {
              void load(false)
            }}
          />
        </Section>
      ) : null}
    </List>
  )
}

function Cover({
  imageUrl,
  systemName,
}: {
  imageUrl?: string
  systemName: string
}) {
  const placeholder = (
    <Image
      systemName={systemName}
      frame={{ width: 48, height: 48 }}
      foregroundStyle="secondaryLabel"
      background="secondarySystemFill"
      clipShape={{ type: "rect", cornerRadius: 8 }}
    />
  )
  if (!imageUrl) return placeholder
  return (
    <Image
      imageUrl={imageUrl}
      resizable={true}
      scaleToFill={true}
      frame={{ width: 48, height: 48 }}
      clipShape={{ type: "rect", cornerRadius: 8 }}
      placeholder={placeholder}
    />
  )
}
