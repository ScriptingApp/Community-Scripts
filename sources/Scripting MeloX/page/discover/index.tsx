import {
  Button,
  HStack,
  Image,
  NavigationLink,
  ScrollView,
  Spacer,
  Tab,
  TabView,
  Text,
  Script,
  VStack,
  ZStack,
  useEffect,
  useObservable,
  useRef,
  useState,
} from "scripting"
import { trackFromNetease } from "../../class/models"
import { formatPlayCount, shuffle } from "../../class/format"
import { neteaseAPI } from "../../class/netease/api"
import { NeteaseAlbum, NeteaseArtist, NeteasePlaylist, NeteaseSong } from "../../class/netease/types"
import { player } from "../../class/player"
import { settings } from "../../class/settings"
import { ACCENT } from "../../class/theme"
import { AlbumDetailPage } from "./album_detail"
import { PlaylistDetailPage } from "./playlist_detail"
import { ArtistDetailPage } from "../search/artist_detail"
import { LoadingView } from "../components/loading_view"
import { ErrorView } from "../components/error_view"

// ─── Data ────────────────────────────────────────────────
type DiscoverData = {
  hero: NeteasePlaylist[]
  playlists: NeteasePlaylist[]
  toplists: NeteasePlaylist[]
  artists: NeteaseArtist[]
  albums: NeteaseAlbum[]
  daily: NeteaseSong[]
}

async function fetchDiscover(): Promise<DiscoverData> {
  const [pl, al, tops, tops2] = await Promise.all([
    neteaseAPI.variedRecommendedPlaylists(24),
    neteaseAPI.newAlbums(12),
    neteaseAPI.toplists().catch(() => [] as NeteasePlaylist[]),
    neteaseAPI.topArtists(50).catch(() => [] as NeteaseArtist[]),
  ])
  // Top 5 with covers → hero carousel; rest → playlist rail
  const withCover = pl.filter((p) => p.coverUrl)
  const hero = withCover.slice(0, 5)
  const playlists = withCover.slice(5)
  const toplists = tops.filter((p) => p.coverUrl).slice(0, 12)
  // Randomize the featured-artist selection so each refresh differs
  const artists = shuffle(tops2.filter((a) => a.coverUrl)).slice(0, 12)

  let daily: NeteaseSong[] = []
  if (settings.isLoggedIn()) {
    try {
      daily = await neteaseAPI.dailySongs()
    } catch {
      daily = []
    }
  }
  return { hero, playlists, toplists, artists, albums: al, daily }
}

// ─── Root ────────────────────────────────────────────────
export function DiscoverView(props?: { onExit?: () => void; showExit?: boolean }) {
  // Home tab must not offer minimize/exit; run entry keeps the dismiss control.
  const showExit = props?.showExit ?? Script.env === "index"
  const exit = props?.onExit ?? (() => Script.minimize())
  const navProps = {
    navigationTitle: "浏览",
    navigationBarTitleDisplayMode: "large" as const,
    ...(showExit
      ? {
          toolbar: {
            topBarLeading: [<Button title="退出" systemImage="xmark" action={exit} />],
          },
        }
      : {}),
  }
  const [data, setData] = useState<DiscoverData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const genRef = useRef(0)
  // Guard so onAppear only triggers the initial fetch. Returning from a detail
  // page re-fires onAppear; without this the whole recommendation set reshuffles
  // every time you back out. Explicit refresh (the button) still calls load().
  const didInitialLoadRef = useRef(false)

  function loadOnce() {
    if (didInitialLoadRef.current) return
    didInitialLoadRef.current = true
    void load()
  }

  async function load() {
    const gen = ++genRef.current
    setLoading(true)
    setError(null)
    try {
      const d = await fetchDiscover()
      if (gen !== genRef.current) return
      setData(d)
    } catch (e) {
      if (gen === genRef.current) setError(String(e))
    } finally {
      if (gen === genRef.current) setLoading(false)
    }
  }

  if (loading && !data) {
    return (
      <VStack
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        onAppear={loadOnce}
        {...navProps}
      >
        <LoadingView />
      </VStack>
    )
  }

  if (error && !data) {
    return (
      <VStack
        spacing={12}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        onAppear={loadOnce}
        {...navProps}
      >
        <ErrorView message={error} onRetry={() => void load()} />
      </VStack>
    )
  }

  return (
    <ScrollView
      onAppear={loadOnce}
      {...navProps}
    >
      <VStack spacing={28} padding={{ bottom: 24 }}>
        {/* Hero Carousel */}
        {data?.hero && data.hero.length > 0 ? (
          <HeroCarousel items={data.hero} />
        ) : null}

        {/* 每日推荐 */}
        {data?.daily && data.daily.length > 0 ? (
          <DailySongsRail songs={data.daily} />
        ) : null}

        {/* 推荐歌单 */}
        {data?.playlists && data.playlists.length > 0 ? (
          <PlaylistRail
            title="推荐歌单"
            items={data.playlists}
            onRefresh={() => void load()}
          />
        ) : null}

        {/* 热门排行榜 */}
        {data?.toplists && data.toplists.length > 0 ? (
          <PlaylistRail title="热门排行榜" items={data.toplists} />
        ) : null}

        {/* 精选艺人 */}
        {data?.artists && data.artists.length > 0 ? (
          <ArtistRail title="精选艺人" items={data.artists} />
        ) : null}

        {/* 新碟上架 */}
        {data?.albums && data.albums.length > 0 ? (
          <AlbumRail title="新碟上架" items={data.albums} />
        ) : null}
      </VStack>
    </ScrollView>
  )
}

// ─── Hero Carousel ───────────────────────────────────────
/** Auto-advance interval for the Discover hero page carousel. */
const HERO_AUTO_MS = 5000

function goHeroPage(indexRef: { current: number }, setTabIndex: (n: number) => void, next: number) {
  indexRef.current = next
  // Animate page change so auto-advance feels like a horizontal slide, not a hard cut.
  void withAnimation(Animation.easeOut(0.4), () => {
    setTabIndex(next)
  })
}

function HeroCarousel({ items }: { items: NeteasePlaylist[] }) {
  const screenW = Device.screen.width
  const slides = items.slice(0, 5)
  const count = slides.length
  const [tabIndex, setTabIndex] = useState(0)
  const indexRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const slidesKey = slides.map((s) => s.id).join(",")

  useEffect(() => {
    indexRef.current = 0
    setTabIndex(0)
  }, [slidesKey])

  useEffect(() => {
    if (count <= 1) return

    function clear() {
      if (timerRef.current != null) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    function schedule() {
      clear()
      timerRef.current = setTimeout(() => {
        const next = (indexRef.current + 1) % count
        goHeroPage(indexRef, setTabIndex, next)
        schedule()
      }, HERO_AUTO_MS)
    }

    schedule()
    return clear
  }, [count, slidesKey])

  return (
    <VStack alignment="leading" spacing={0}>
      <Text
        font="caption"
        fontWeight="semibold"
        foregroundStyle={ACCENT}
        padding={{ horizontal: 16, bottom: 4 }}
        textCase="uppercase"
      >
        立即观看
      </Text>

      <TabView
        tabViewStyle="pageAutomaticDisplayIndex"
        tabIndex={tabIndex}
        onTabIndexChanged={(value: number) => {
          // Finger swipe already uses the page scroll transition; only sync state
          // and restart the 5s auto-advance from the page the user landed on.
          indexRef.current = value
          setTabIndex(value)
          if (timerRef.current != null) clearTimeout(timerRef.current)
          if (count > 1) {
            timerRef.current = setTimeout(() => {
              const next = (indexRef.current + 1) % count
              goHeroPage(indexRef, setTabIndex, next)
            }, HERO_AUTO_MS)
          }
        }}
        frame={{ height: screenW * 0.7 }}
      >
        {slides.map((pl, idx) => (
          <Tab key={`hero-${pl.id}`} title="" systemImage="circle" value={idx}>
            <NavigationLink destination={<PlaylistDetailPage playlistId={pl.id} title={pl.name} />}>
              <HeroCard playlist={pl} />
            </NavigationLink>
          </Tab>
        ))}
      </TabView>
    </VStack>
  )
}

function HeroCard({ playlist }: { playlist: NeteasePlaylist }) {
  const coverUrl = playlist.coverUrl

  const placeholder = (
    <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
      <Image
        systemName="music.note.list"
        font={60}
        foregroundStyle="tertiaryLabel"
      />
    </ZStack>
  )

  return (
    <VStack alignment="leading" spacing={6} padding={{ horizontal: 16 }}>
      <Text lineLimit={1} font="title2" fontWeight="bold">
        {playlist.name}
      </Text>
      <Text lineLimit={1} font="subheadline" foregroundStyle="secondaryLabel">
        {playlist.creator || formatPlayCount(playlist.playCount, "歌单")}
      </Text>
      {coverUrl ? (
        <Image
          imageUrl={coverUrl}
          resizable
          scaleToFill
          frame={{ maxWidth: "infinity", height: Device.screen.width * 0.5 }}
          clipShape={{ type: "rect", cornerRadius: 12 }}
          placeholder={placeholder}
        />
      ) : (
        <ZStack
          frame={{ maxWidth: "infinity", height: Device.screen.width * 0.5 }}
          clipShape={{ type: "rect", cornerRadius: 12 }}
          background="secondarySystemFill"
        >
          <Image systemName="music.note.list" font={60} foregroundStyle="tertiaryLabel" />
        </ZStack>
      )}
    </VStack>
  )
}

// ─── Daily Songs Rail ────────────────────────────────────
function DailySongsRail({ songs }: { songs: NeteaseSong[] }) {
  const items = songs.slice(0, 12)
  return (
    <VStack alignment="leading" spacing={10}>
      <HStack padding={{ horizontal: 16 }}>
        <Text font="title3" fontWeight="bold">
          每日推荐
        </Text>
        <Spacer />
        <Button
          buttonStyle="plain"
          action={() => {
            void player.playTracks(
              songs.map((s) => trackFromNetease(s)),
              0,
            )
          }}
        >
          <HStack spacing={4}>
            <Image systemName="play.fill" font={13} foregroundStyle={ACCENT} />
            <Text font="subheadline" foregroundStyle={ACCENT}>
              播放全部
            </Text>
          </HStack>
        </Button>
      </HStack>

      <ScrollView axes="horizontal" contentMargins={{ edges: "horizontal", insets: 16 }}>
        <HStack spacing={12}>
          {items.map((song, idx) => (
            <VStack
              key={`daily-${song.id}`}
              alignment="leading"
              spacing={6}
              frame={{ width: 140 }}
              onTapGesture={() => {
                void player.play(trackFromNetease(song))
              }}
            >
              <CoverCard imageUrl={song.coverUrl} size={140} systemName="music.note" />
              <Text lineLimit={1} font="caption" fontWeight="medium">
                {song.name}
              </Text>
              <Text lineLimit={1} font="caption2" foregroundStyle="secondaryLabel">
                {song.artists.join(" / ")}
              </Text>
            </VStack>
          ))}
        </HStack>
      </ScrollView>
    </VStack>
  )
}

// ─── Playlist Rail ───────────────────────────────────────
function PlaylistRail({
  title,
  items,
  onRefresh,
}: {
  title: string
  items: NeteasePlaylist[]
  onRefresh?: () => void
}) {
  return (
    <VStack alignment="leading" spacing={10}>
      <HStack padding={{ horizontal: 16 }}>
        <Text font="title3" fontWeight="bold">
          {title}
        </Text>
        <Spacer />
        {onRefresh ? (
          <Button buttonStyle="plain" action={onRefresh}>
            <HStack spacing={4}>
              <Image
                systemName="arrow.triangle.2.circlepath"
                font={13}
                foregroundStyle={ACCENT}
              />
              <Text font="subheadline" foregroundStyle={ACCENT}>
                换一批
              </Text>
            </HStack>
          </Button>
        ) : null}
      </HStack>

      <ScrollView axes="horizontal" contentMargins={{ edges: "horizontal", insets: 16 }}>
        <HStack spacing={14} alignment="top">
          {items.map((pl) => (
            <NavigationLink
              key={`pl-${pl.id}`}
              destination={<PlaylistDetailPage playlistId={pl.id} title={pl.name} />}
            >
              <VStack alignment="center" spacing={6} frame={{ width: 160 }}>
                <CoverCard imageUrl={pl.coverUrl} size={160} systemName="music.note.list" />
                <Text
                  lineLimit={{ max: 2, reservesSpace: true }}
                  font="caption"
                  fontWeight="medium"
                  multilineTextAlignment="center"
                  frame={{ maxWidth: "infinity" }}
                >
                  {pl.name}
                </Text>
              </VStack>
            </NavigationLink>
          ))}
        </HStack>
      </ScrollView>
    </VStack>
  )
}

// ─── Album Rail ──────────────────────────────────────────
function AlbumRail({ title, items }: { title: string; items: NeteaseAlbum[] }) {
  return (
    <VStack alignment="leading" spacing={10}>
      <Text font="title3" fontWeight="bold" padding={{ horizontal: 16 }}>
        {title}
      </Text>

      <ScrollView axes="horizontal" contentMargins={{ edges: "horizontal", insets: 16 }}>
        <HStack spacing={14} alignment="top">
          {items.map((album) => (
            <NavigationLink
              key={`al-${album.id}`}
              destination={<AlbumDetailPage albumId={album.id} title={album.name} />}
            >
              <VStack alignment="center" spacing={6} frame={{ width: 160 }}>
                <CoverCard imageUrl={album.coverUrl} size={160} systemName="opticaldisc" />
                <Text
                  lineLimit={1}
                  font="caption"
                  fontWeight="medium"
                  multilineTextAlignment="center"
                  frame={{ maxWidth: "infinity" }}
                >
                  {album.name}
                </Text>
                <Text
                  lineLimit={1}
                  font="caption2"
                  foregroundStyle="secondaryLabel"
                  multilineTextAlignment="center"
                  frame={{ maxWidth: "infinity" }}
                >
                  {album.artist}
                </Text>
              </VStack>
            </NavigationLink>
          ))}
        </HStack>
      </ScrollView>
    </VStack>
  )
}

// ─── Artist Rail (circular avatars) ────────────────────
function ArtistRail({ title, items }: { title: string; items: NeteaseArtist[] }) {
  return (
    <VStack alignment="leading" spacing={10}>
      <Text font="title3" fontWeight="bold" padding={{ horizontal: 16 }}>
        {title}
      </Text>

      <ScrollView axes="horizontal" contentMargins={{ edges: "horizontal", insets: 16 }}>
        <HStack spacing={16} alignment="top">
          {items.map((artist) => (
            <NavigationLink
              key={`ar-${artist.id}`}
              destination={<ArtistDetailPage artistId={artist.id} title={artist.name} />}
            >
              <VStack alignment="center" spacing={8} frame={{ width: 96 }}>
                <ArtistAvatar imageUrl={artist.coverUrl} size={96} />
                <Text
                  lineLimit={1}
                  font="caption"
                  fontWeight="medium"
                  multilineTextAlignment="center"
                  frame={{ maxWidth: "infinity" }}
                >
                  {artist.name}
                </Text>
              </VStack>
            </NavigationLink>
          ))}
        </HStack>
      </ScrollView>
    </VStack>
  )
}

function ArtistAvatar({ imageUrl, size }: { imageUrl?: string; size: number }) {
  const placeholder = (
    <ZStack
      frame={{ width: size, height: size }}
      clipShape="circle"
      background="secondarySystemFill"
    >
      <Image systemName="person.fill" font={size * 0.4} foregroundStyle="tertiaryLabel" />
    </ZStack>
  )
  if (!imageUrl) return placeholder
  return (
    <Image
      imageUrl={imageUrl}
      resizable
      scaleToFill
      frame={{ width: size, height: size }}
      clipShape="circle"
      placeholder={placeholder}
    />
  )
}

// ─── Shared Cover Card ───────────────────────────────────
function CoverCard({
  imageUrl,
  size,
  systemName,
}: {
  imageUrl?: string
  size: number
  systemName: string
}) {
  const placeholder = (
    <ZStack
      frame={{ width: size, height: size }}
      clipShape={{ type: "rect", cornerRadius: 10 }}
      background="secondarySystemFill"
    >
      <Image systemName={systemName} font={size * 0.25} foregroundStyle="tertiaryLabel" />
    </ZStack>
  )
  if (!imageUrl) return placeholder
  return (
    <Image
      imageUrl={imageUrl}
      resizable
      scaleToFill
      frame={{ width: size, height: size }}
      clipShape={{ type: "rect", cornerRadius: 10 }}
      placeholder={placeholder}
    />
  )
}

// ─── Helpers ─────────────────────────────────────────────
