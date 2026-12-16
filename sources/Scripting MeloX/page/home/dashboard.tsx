import {
  Button,
  HStack,
  Image,
  LazyVGrid,
  NavigationLink,
  NavigationStack,
  ProgressView,
  ScrollView,
  Spacer,
  Text,
  VStack,
  ZStack,
  fetch,
  useColorScheme,
  useEffect,
  useRef,
  useState,
} from "scripting"
import { bootstrapMeloX } from "../../class/app_bootstrap"
import {
  HOME_SLOT_KIND_ORDER,
  HOME_SLOT_LABELS,
  HomeSlotConfig,
  HomeSlotKind,
  HomeSlotLoadResult,
  loadHomeSlot,
  readHomeSlotConfig,
  writeHomeSlotConfig,
} from "../../class/home_slot"
import { isVipTrack, Track } from "../../class/models"
import { refreshProfile } from "../../class/netease/auth"
import { player } from "../../class/player"
import { PlayerStateProvider } from "../../class/player_state"
import { settings } from "../../class/settings"
import { ACCENT, SurfacePalette, surfacePalette } from "../../class/theme"
import { ErrorView } from "../components/error_view"
import { IntelligenceRow } from "../components/intelligence_row"
import { LoadingView } from "../components/loading_view"
import { NowPlayingCard } from "../components/now_playing_card"
import { VipBadge } from "../components/vip_badge"
import { SearchView } from "../search"
import { SettingView } from "../settings"

type Phase = "booting" | "ready" | "error"

const PAGE_PAD = 20

const HITOKOTO_URL = "https://v1.hitokoto.cn/?c=j&encode=text"
const HITOKOTO_FALLBACK = "音乐是流动的建筑。"

const SLOT_ICONS: Record<HomeSlotKind, string> = {
  daily: "sun.max.fill",
  favorites: "heart.fill",
  recent: "clock.fill",
  cloud: "icloud.fill",
}

const GRID_COLUMNS = [
  {
    size: { type: "flexible" as const, min: 140, max: "infinity" as const },
    spacing: 16,
    alignment: "top" as const,
  },
  {
    size: { type: "flexible" as const, min: 140, max: "infinity" as const },
    spacing: 16,
    alignment: "top" as const,
  },
]

/**
 * Home tab: greeting + hitokoto, now playing, 4 equal chips, cover grid.
 * Toolbar: refresh + search only. Script-run Discover owns the hero carousel.
 */
export function HomeDashboard() {
  return (
    <PlayerStateProvider>
      <HomeDashboardBody />
    </PlayerStateProvider>
  )
}

function HomeDashboardBody() {
  const scheme = useColorScheme()
  const c = surfacePalette(scheme)
  const [phase, setPhase] = useState<Phase>("booting")
  const [bootError, setBootError] = useState<string | null>(null)
  const [slotConfig, setSlotConfig] = useState<HomeSlotConfig>(readHomeSlotConfig)
  const [slot, setSlot] = useState<HomeSlotLoadResult | null>(null)
  const [slotLoading, setSlotLoading] = useState(false)
  const [slotError, setSlotError] = useState<string | null>(null)
  const [helloName, setHelloName] = useState<string | null>(null)
  const [hitokoto, setHitokoto] = useState(HITOKOTO_FALLBACK)
  const bootGenRef = useRef(0)
  const slotGenRef = useRef(0)
  const didBootRef = useRef(false)

  async function loadGreeting() {
    if (!settings.isLoggedIn()) {
      setHelloName(null)
      return
    }
    const cached = settings.getProfile()?.nickname?.trim()
    if (cached) setHelloName(cached)
    try {
      const name = (await refreshProfile()).trim()
      if (name && name !== "未登录") setHelloName(name)
    } catch {
      // keep cached / null
    }
  }

  async function loadHitokoto() {
    try {
      const res = await fetch(HITOKOTO_URL)
      if (!res.ok) return
      const text = (await res.text()).trim()
      if (text) setHitokoto(text.replace(/\s+/g, " "))
    } catch {
      // keep fallback
    }
  }

  async function boot() {
    const gen = ++bootGenRef.current
    setPhase("booting")
    setBootError(null)
    try {
      await bootstrapMeloX({ reloadWidgets: false })
      if (gen !== bootGenRef.current) return
      setPhase("ready")
      void loadGreeting()
      void loadHitokoto()
      void refreshSlot(readHomeSlotConfig())
    } catch (e) {
      if (gen !== bootGenRef.current) return
      setBootError(String(e))
      setPhase("error")
    }
  }

  async function refreshSlot(config: HomeSlotConfig = slotConfig) {
    const gen = ++slotGenRef.current
    setSlotLoading(true)
    setSlotError(null)
    try {
      const result = await loadHomeSlot(config)
      if (gen !== slotGenRef.current) return
      setSlot(result)
      setSlotConfig(config)
    } catch (e) {
      if (gen !== slotGenRef.current) return
      setSlotError(String(e))
    } finally {
      if (gen === slotGenRef.current) setSlotLoading(false)
    }
  }

  useEffect(() => {
    if (didBootRef.current) return
    didBootRef.current = true
    void boot()
  }, [])

  if (phase === "booting") {
    return (
      <VStack
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        background={c.pageBg}
        navigationTitle=""
      >
        <LoadingView />
      </VStack>
    )
  }

  if (phase === "error") {
    return (
      <NavigationStack navigationContainerBackground={c.pageBg}>
        <VStack
          frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
          background={c.pageBg}
          navigationTitle="MeloX"
          toolbarBackground={{
            style: c.pageBg,
            bars: ["navigationBar"],
          }}
          toolbarBackgroundVisibility={{
            visibility: "visible",
            bars: ["navigationBar"],
          }}
        >
          <ErrorView
            message={bootError || "启动失败"}
            onRetry={() => {
              didBootRef.current = true
              void boot()
            }}
          />
        </VStack>
      </NavigationStack>
    )
  }

  return (
    <NavigationStack navigationContainerBackground={c.pageBg}>
      <HomeRootPage
        colors={c}
        helloName={helloName}
        hitokoto={hitokoto}
        slot={slot}
        slotConfig={slotConfig}
        slotLoading={slotLoading}
        slotError={slotError}
        onRefreshAll={() => {
          void loadHitokoto()
          void loadGreeting()
          void refreshSlot()
        }}
        onSelectKind={(kind) => {
          if (kind === slotConfig.kind) {
            void refreshSlot(slotConfig)
            return
          }
          const next = { kind }
          writeHomeSlotConfig(next)
          void refreshSlot(next)
        }}
      />
    </NavigationStack>
  )
}

function HomeRootPage({
  colors: c,
  helloName,
  hitokoto,
  slot,
  slotConfig,
  slotLoading,
  slotError,
  onRefreshAll,
  onSelectKind,
}: {
  colors: SurfacePalette
  helloName: string | null
  hitokoto: string
  slot: HomeSlotLoadResult | null
  slotConfig: HomeSlotConfig
  slotLoading: boolean
  slotError: string | null
  onRefreshAll: () => void
  onSelectKind: (kind: HomeSlotKind) => void
}) {
  const tracks = slot?.tracks ?? []
  const coverSize = Math.floor((Device.screen.width - PAGE_PAD * 2 - 16) / 2)
  const greeting = helloName ? `Hello，${helloName}` : "Hello，陌生人"

  async function playAll(list: Track[]) {
    if (list.length === 0) return
    try {
      await player.playTracks(list, 0)
    } catch (e) {
      await Dialog.alert({ title: "播放失败", message: String(e) })
    }
  }

  async function playOne(list: Track[], index: number) {
    try {
      await player.playTracks(list, index)
    } catch (e) {
      await Dialog.alert({ title: "播放失败", message: String(e) })
    }
  }

  // Host Home chrome (Scripting bottom tab) sits outside our ScrollView. A bare
  // ScrollView background only paints content height, leaving a black band above
  // the host tab. Full-bleed pageBg under the scroll fixes that without shoving
  // content under the bar (content still uses safe-area + bottom padding).
  return (
    <ZStack
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      navigationTitle=""
      navigationBarTitleDisplayMode="inline"
      toolbarBackground={{
        style: c.pageBg,
        bars: ["navigationBar"],
      }}
      toolbarBackgroundVisibility={{
        visibility: "visible",
        bars: ["navigationBar"],
      }}
      onAppear={() => {
        try {
          player.hydrateFromStorage()
          player.syncPlaybackLease()
        } catch {
          // best-effort
        }
      }}
      toolbar={{
        topBarTrailing: [
          <Button key="refresh" buttonStyle="plain" action={onRefreshAll} disabled={slotLoading}>
            <Image
              systemName="arrow.clockwise"
              foregroundStyle={slotLoading ? c.textFaint : c.textDim}
            />
          </Button>,
          <NavigationLink key="search" destination={<SearchView />}>
            <Image systemName="magnifyingglass" foregroundStyle={c.textDim} />
          </NavigationLink>,
        ],
      }}
    >
      <VStack
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        background={c.pageBg}
        ignoresSafeArea={{
          regions: "container",
          edges: ["top", "bottom"],
        }}
      />
      <ScrollView
        background="clear"
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      >
      <VStack
        spacing={20}
        padding={{ bottom: 120 }}
        alignment="leading"
        frame={{ maxWidth: "infinity" }}
      >
        <VStack
          alignment="leading"
          spacing={8}
          padding={{ horizontal: PAGE_PAD, top: 8 }}
          frame={{ maxWidth: "infinity", alignment: "leading" }}
        >
          <Text font={34} fontWeight="bold" foregroundStyle={c.text} lineLimit={2}>
            {greeting}
          </Text>
          <Text font="subheadline" foregroundStyle={c.textDim} lineLimit={2}>
            {hitokoto}
          </Text>
        </VStack>

        <VStack padding={{ horizontal: PAGE_PAD }} frame={{ maxWidth: "infinity" }}>
          <NowPlayingCard />
        </VStack>

        <VStack padding={{ horizontal: PAGE_PAD }} frame={{ maxWidth: "infinity" }}>
          <IntelligenceRow colors={c} />
        </VStack>

        {/* 4 equal-width chips; left/right edges match player card (PAGE_PAD). */}
        <HStack spacing={10} padding={{ horizontal: PAGE_PAD }} frame={{ maxWidth: "infinity" }}>
          {HOME_SLOT_KIND_ORDER.map((kind) => {
            const on = slotConfig.kind === kind
            return (
              <Button
                key={kind}
                buttonStyle="plain"
                action={() => onSelectKind(kind)}
              >
                <VStack spacing={8} frame={{ maxWidth: "infinity" }}>
                  <ZStack
                    frame={{ width: 56, height: 56 }}
                    background={on ? c.chipOn : c.chip}
                    clipShape="circle"
                  >
                    <Image
                      systemName={SLOT_ICONS[kind]}
                      font={20}
                      foregroundStyle={on ? c.text : c.textDim}
                    />
                  </ZStack>
                  <Text
                    font="caption2"
                    fontWeight={on ? "semibold" : "regular"}
                    foregroundStyle={on ? c.text : c.textDim}
                    lineLimit={1}
                    multilineTextAlignment="center"
                    frame={{ maxWidth: "infinity" }}
                  >
                    {HOME_SLOT_LABELS[kind]}
                  </Text>
                </VStack>
              </Button>
            )
          })}
        </HStack>

        <HStack padding={{ horizontal: PAGE_PAD }}>
          <Text font="title3" fontWeight="bold" foregroundStyle={c.text}>
            {HOME_SLOT_LABELS[slotConfig.kind]}
          </Text>
          <Spacer />
          {tracks.length > 0 ? (
            <Button
              buttonStyle="plain"
              action={() => {
                void playAll(tracks)
              }}
            >
              <HStack
                spacing={6}
                padding={{ horizontal: 12, vertical: 7 }}
                background={c.chip}
                clipShape={{ type: "rect", cornerRadius: 16 }}
              >
                <Image systemName="play.fill" font={11} foregroundStyle={ACCENT} />
                <Text font="caption" fontWeight="semibold" foregroundStyle={c.textDim}>
                  播放全部 · {tracks.length}
                </Text>
              </HStack>
            </Button>
          ) : null}
        </HStack>

        <VStack padding={{ horizontal: PAGE_PAD }} frame={{ maxWidth: "infinity" }}>
          {slotLoading && tracks.length === 0 ? (
            <HStack padding={{ vertical: 48 }} frame={{ maxWidth: "infinity" }}>
              <Spacer />
              <ProgressView tint={ACCENT} />
              <Spacer />
            </HStack>
          ) : null}

          {slotError ? (
            <VStack spacing={12} padding={{ vertical: 32 }} frame={{ maxWidth: "infinity" }}>
              <Text font="subheadline" foregroundStyle={c.textDim} multilineTextAlignment="center">
                {slotError}
              </Text>
              <Button title="重试" tint={ACCENT} action={onRefreshAll} />
            </VStack>
          ) : null}

          {!slotError && !slotLoading && tracks.length === 0 ? (
            <VStack spacing={14} padding={{ vertical: 40 }} frame={{ maxWidth: "infinity" }}>
              <ZStack frame={{ width: 64, height: 64 }} background={c.chip} clipShape="circle">
                <Image
                  systemName={slot?.needsLogin ? "person.fill" : "music.note"}
                  font={24}
                  foregroundStyle={c.textFaint}
                />
              </ZStack>
              <Text font="subheadline" foregroundStyle={c.textDim} multilineTextAlignment="center">
                {slot?.emptyMessage ?? "暂无内容"}
              </Text>
              {slot?.needsLogin ? (
                <NavigationLink destination={<SettingView embed />}>
                  <Text font="subheadline" fontWeight="semibold" foregroundStyle={ACCENT}>
                    去登录
                  </Text>
                </NavigationLink>
              ) : null}
            </VStack>
          ) : null}

          {tracks.length > 0 ? (
            <LazyVGrid columns={GRID_COLUMNS} spacing={20} alignment="leading">
              {tracks.map((track, index) => (
                <CoverTile
                  key={`${slotConfig.kind}-${track.id}-${index}`}
                  colors={c}
                  track={track}
                  size={coverSize}
                  onPlay={() => void playOne(tracks, index)}
                />
              ))}
            </LazyVGrid>
          ) : null}
        </VStack>
      </VStack>
    </ScrollView>
    </ZStack>
  )
}

function CoverTile({
  colors: c,
  track,
  size,
  onPlay,
}: {
  colors: SurfacePalette
  track: Track
  size: number
  onPlay: () => void
}) {
  const radius = 12
  const shape = { type: "rect" as const, cornerRadius: radius }
  const placeholder = (
    <ZStack frame={{ width: size, height: size }} clipShape={shape} background={c.chip}>
      <Image systemName="music.note" font={size * 0.2} foregroundStyle={c.textFaint} />
    </ZStack>
  )

  return (
    <VStack
      alignment="leading"
      spacing={10}
      frame={{ maxWidth: "infinity" }}
      contentShape="rect"
      onTapGesture={onPlay}
    >
      {track.coverUrl ? (
        <Image
          imageUrl={track.coverUrl}
          resizable={true}
          scaleToFill={true}
          frame={{ width: size, height: size }}
          clipShape={shape}
          placeholder={placeholder}
        />
      ) : (
        placeholder
      )}

      <VStack alignment="leading" spacing={4} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        <HStack spacing={4} alignment="center">
          <Text font="subheadline" fontWeight="semibold" foregroundStyle={c.text} lineLimit={2}>
            {track.title}
          </Text>
          {isVipTrack(track) ? <VipBadge /> : null}
        </HStack>
        <Text
          font="caption"
          fontWeight="medium"
          foregroundStyle={c.textDim}
          lineLimit={1}
          textCase="uppercase"
        >
          {track.artist}
        </Text>
      </VStack>
    </VStack>
  )
}
