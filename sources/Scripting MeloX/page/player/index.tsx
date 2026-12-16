import {
  Button,
  Color,
  HStack,
  Image,
  Slider,
  Spacer,
  Text,
  VStack,
  ZStack,
  useEffect,
  useState,
} from "scripting"
import { favorites, useFavorite } from "../../class/favorites"
import { formatTime } from "../../class/format"
import { isVipTrack } from "../../class/models"
import { nextPlayMode, playModeIcon } from "../../class/play_mode"
import { player } from "../../class/player"
import {
  PlayerProgressProvider,
  usePlayerProgress,
  usePlayerState,
} from "../../class/player_state"
import { ACCENT } from "../../class/theme"
import { trackQuickActions } from "../../class/track_actions"
import { InlineLyrics } from "./lyrics"
import { QueueSheet } from "./queue"
import { VipBadge } from "../components/vip_badge"

export function PlayerView() {
  return (
    <PlayerProgressProvider>
      <PlayerPage />
    </PlayerProgressProvider>
  )
}

function PlayerPage() {
  const { currentMusic, isPlaying, playMode, lyrics, state, revision } = usePlayerState()
  const { currentTime, duration } = usePlayerProgress()

  const [showQueue, setShowQueue] = useState(false)
  const [showLyrics, setShowLyrics] = useState(false)
  // Favorite state is shared app-wide so toggles here reflect on lists (and vice
  // versa) without a reload.
  const favorite = useFavorite(currentMusic)
  const [volume, setVolume] = useState(player.getVolume())
  const trackKey = `${currentMusic?.id ?? "none"}:${revision}`

  // Re-read the effective gain when the track changes (the AVPlayer is recreated
  // on some transitions).
  useEffect(() => {
    setVolume(player.getVolume())
  }, [currentMusic?.id])

  async function handleToggleFavorite() {
    if (!currentMusic) return
    try {
      await favorites.toggle(currentMusic)
    } catch (e) {
      await Dialog.alert({ title: "操作失败", message: `无法更新收藏状态\n${String(e)}` })
    }
  }

  // Cross-entry duration may be 0 until the publisher reports AVPlayer dur.
  // Never use max=0 / clamp value to 0 or the bar looks frozen.
  const progressMax = duration > 0 ? duration : Math.max(currentTime + 1, 1)
  const progressValue = Math.max(0, Math.min(currentTime, progressMax))
  const remaining = Math.max(0, progressMax - progressValue)
  // Disable prev/next while a source is resolving so rapid re-taps don't stack
  // redundant resolutions (the generation counter discards stale ones, but the
  // taps still feel janky). Play/pause stays responsive.
  const busy = state === "loading"
  const compactScreen = Device.screen.height < 720
  const artSide = Math.min(Device.screen.width - 96, compactScreen ? 220 : 280)
  // Lyrics mode uses an explicit three-part budget: compact track header,
  // clipped lyric viewport, and fixed transport controls.
  const lyricHeaderHeight = compactScreen ? 58 : 72
  const transportBudget = compactScreen ? 184 : 202
  const lyricViewportHeight = Math.max(
    120,
    Math.min(
      Device.screen.height - 120 - lyricHeaderHeight - transportBudget,
      430,
    ),
  )

  return (
    <ZStack
      alignment="top"
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
    >
      {/* Blurred cover backdrop — key forces swap when track changes */}
      {currentMusic?.coverUrl ? (
        <Image
          key={`bg-${currentMusic.id}`}
          imageUrl={currentMusic.coverUrl}
          resizable={true}
          scaleToFill={true}
          frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
          blur={40}
          clipped={true}
          
          ignoresSafeArea={{ regions: "all", edges: "all" }}
        />
      ) : (
        <VStack
          frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
          background="systemBackground"
          ignoresSafeArea={{ regions: "all", edges: "all" }}
        />
      )}
      {/* Dimming scrim so foreground stays legible */}
      <VStack
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        background={{
          colors: ["rgba(0,0,0,0.25)", "rgba(0,0,0,0.55)", "rgba(0,0,0,0.85)"],
          startPoint: "top",
          endPoint: "bottom",
        }}
        ignoresSafeArea={{ regions: "all", edges: "all" }}
      />

      {/* Foreground content — fixed full width avoids the accessory-sheet collapse */}
      <VStack
        spacing={0}
        frame={{ width: Device.screen.width, height: Device.screen.height - 120 }}
        sheet={{
          isPresented: showQueue,
          onChanged: setShowQueue,
          content: <QueueSheet />,
        }}
      >
          {/* Artwork keeps generous top space; lyrics become the page body. */}
          {!showLyrics && !compactScreen ? (
            <>
              <Spacer />
              <Spacer />
            </>
          ) : null}

          {/* Inner column carries the horizontal insets */}
          <VStack
            spacing={0}
            frame={{ width: Device.screen.width - 56 }}
          >
          {/* Apple Music-style compact track context above immersive lyrics. */}
          {showLyrics ? (
            <HStack
              key={`lyric-meta-${trackKey}`}
              spacing={12}
              frame={{ maxWidth: "infinity", height: lyricHeaderHeight }}
               
              padding={{ top: compactScreen ? 4 : 10, bottom: compactScreen ? 4 : 8 }}
            >
              {currentMusic?.coverUrl ? (
                <Image
                  imageUrl={currentMusic.coverUrl}
                  resizable={true}
                  scaleToFill={true}
                  frame={{ width: compactScreen ? 48 : 58, height: compactScreen ? 48 : 58 }}
                  clipShape={{ type: "rect", cornerRadius: 8 }}
                />
              ) : null}
              <VStack alignment="leading" spacing={2} frame={{ maxWidth: "infinity", alignment: "leading" }}>
                <HStack spacing={5} frame={{ maxWidth: "infinity", alignment: "leading" }}>
                  <Text font="headline" bold={true} foregroundStyle="white" lineLimit={1}>
                    {currentMusic?.title || "未在播放"}
                  </Text>
                  {currentMusic && isVipTrack(currentMusic) ? <VipBadge /> : null}
                </HStack>
                <Text font="subheadline" foregroundStyle="rgba(255,255,255,0.58)" lineLimit={1}>
                  {currentMusic?.artist || "选择一首歌曲开始"}
                </Text>
              </VStack>
              <Button action={() => void handleToggleFavorite()} disabled={!currentMusic}>
                <CircleIcon
                  systemName={favorite ? "star.fill" : "star"}
                  tint={favorite ? ACCENT : "white"}
                />
              </Button>
              <Button
                action={() => currentMusic && void trackQuickActions(currentMusic)}
                disabled={!currentMusic}
              >
                <CircleIcon systemName="ellipsis" tint="white" />
              </Button>
            </HStack>
          ) : null}

                     {/* Lyrics start immediately below the fixed track header. */}

          {/* Cover art OR an immersive lyric body. */}
          <VStack
            frame={{ maxWidth: "infinity", height: showLyrics ? lyricViewportHeight : artSide + 16, alignment: "topLeading" }}
                         
            clipped={showLyrics}
             padding={{ vertical: showLyrics ? 0 : 8 }}
          >
            {showLyrics ? (
              <VStack
                alignment="leading"
                spacing={0}
                frame={{ maxWidth: "infinity", height: lyricViewportHeight, alignment: "topLeading" }}
                                 
              >
                <InlineLyrics
                  key={`lyrics-${currentMusic?.id || "none"}`}
                  lyrics={lyrics}
                  currentTime={currentTime}
                  height={lyricViewportHeight}
                  trackId={currentMusic?.id || ""}
                  isPlaying={isPlaying && !showQueue}
                  trackTitle={currentMusic?.title || ""}
                  trackArtist={currentMusic?.artist || ""}
                />
              </VStack>
            ) : (
              <ArtworkView
                key={`art-${currentMusic?.id ?? "none"}`}
                trackId={currentMusic?.id}
                coverUrl={currentMusic?.coverUrl}
                side={artSide}
              />
            )}
          </VStack>

          {!showLyrics ? <Spacer /> : null}

          {/* Metadata is omitted in immersive lyric mode so controls remain reachable on compact screens. */}
          {!showLyrics ? (
            <HStack
              key={`meta-${trackKey}`}
              spacing={12}
              frame={{ maxWidth: "infinity" }}
              padding={{ top: 8, bottom: 6 }}
            >
            <VStack alignment="leading" spacing={2} frame={{ maxWidth: "infinity", alignment: "leading" }}>
              <HStack spacing={6} frame={{ maxWidth: "infinity", alignment: "leading" }}>
                <Text font="title2" bold={true} foregroundStyle="white" lineLimit={1}>
                  {currentMusic?.title || "未在播放"}
                </Text>
                {currentMusic && isVipTrack(currentMusic) ? <VipBadge /> : null}
              </HStack>
              <Text font="headline" foregroundStyle="rgba(255,255,255,0.7)" lineLimit={1}>
                {currentMusic?.artist || "选择一首歌曲开始"}
              </Text>
            </VStack>
            <Button action={() => void handleToggleFavorite()} disabled={!currentMusic}>
              <CircleIcon
                systemName={favorite ? "star.fill" : "star"}
                tint={favorite ? ACCENT : "white"}
              />
            </Button>
            <Button
              action={() => currentMusic && void trackQuickActions(currentMusic)}
              disabled={!currentMusic}
            >
              <CircleIcon systemName="ellipsis" tint="white" />
            </Button>
            </HStack>
          ) : null}

          {/* Progress */}
          <VStack spacing={2} frame={{ maxWidth: "infinity" }} padding={{ top: 6 }}>
            <Slider
              value={progressValue}
              min={0}
              max={progressMax}
              step={0.1}
              tint="rgba(255,255,255,0.9)"
              onChanged={(value: number) => player.seek(value)}
            />
            <HStack>
              <Text font="caption2" foregroundStyle="rgba(255,255,255,0.6)">
                {formatTime(currentTime)}
              </Text>
              {state === "loading" ? (
                <>
                  <Spacer />
                  <Text font="caption2" foregroundStyle="rgba(255,255,255,0.6)">
                    解析中…
                  </Text>
                </>
              ) : state === "error" ? (
                <>
                  <Spacer />
                  <Text font="caption2" foregroundStyle={ACCENT}>
                    播放失败
                  </Text>
                </>
              ) : null}
              <Spacer />
              <Text font="caption2" foregroundStyle="rgba(255,255,255,0.6)">
                -{formatTime(remaining)}
              </Text>
            </HStack>
          </VStack>

          {/* Transport controls */}
          <HStack spacing={0} frame={{ maxWidth: "infinity" }} padding={{ top: compactScreen ? 8 : 16, bottom: compactScreen ? 6 : 12 }}>
            <Spacer />
            <Button action={() => void player.previous()} disabled={busy}>
              <Image
                systemName="backward.fill"
                font={30}
                foregroundStyle={busy ? "rgba(255,255,255,0.35)" : "white"}
              />
            </Button>
            <Spacer />
            <Button
              action={() => {
                if (isPlaying) void player.pause()
                else void player.play()
              }}
            >
              <Image
                systemName={isPlaying ? "pause.fill" : "play.fill"}
                font={44}
                foregroundStyle="white"
              />
            </Button>
            <Spacer />
            <Button action={() => void player.next()} disabled={busy}>
              <Image
                systemName="forward.fill"
                font={30}
                foregroundStyle={busy ? "rgba(255,255,255,0.35)" : "white"}
              />
            </Button>
            <Spacer />
          </HStack>

          {/* Volume — hidden in lyric mode to preserve the immersive lyric body. */}
          {!showLyrics && !compactScreen ? (
            <HStack spacing={10} frame={{ maxWidth: "infinity" }} padding={{ bottom: 6 }}>
              <Image systemName="speaker.fill" font={12} foregroundStyle="rgba(255,255,255,0.6)" />
              <Slider
                value={volume}
                min={0}
                max={1}
                step={0.01}
                tint="rgba(255,255,255,0.9)"
                onChanged={(value: number) => {
                  setVolume(value)
                  player.setVolume(value)
                }}
              />
              <Image
                systemName="speaker.wave.3.fill"
                font={12}
                foregroundStyle="rgba(255,255,255,0.6)"
              />
            </HStack>
          ) : null}

          {/* Bottom bar: lyrics toggle (left) · mode (center) · queue (right) */}
          <HStack frame={{ maxWidth: "infinity" }} padding={{ top: 10 }}>
            <Button action={() => setShowLyrics((v) => !v)}>
              <Image
                systemName="quote.bubble"
                font={20}
                foregroundStyle={showLyrics ? ACCENT : "rgba(255,255,255,0.85)"}
              />
            </Button>
            <Spacer />
            <Button action={() => player.setPlayMode(nextPlayMode(playMode))}>
              <Image
                systemName={playModeIcon(playMode)}
                font={20}
                foregroundStyle="rgba(255,255,255,0.85)"
              />
            </Button>
            <Spacer />
            <Button action={() => setShowQueue(true)}>
              <Image
                systemName="list.bullet"
                font={20}
                foregroundStyle="rgba(255,255,255,0.85)"
              />
            </Button>
          </HStack>
          </VStack>

          <VStack frame={{ height: showLyrics || compactScreen ? 8 : 24 }} />
      </VStack>
    </ZStack>
  )
}

function ArtworkView({
  coverUrl,
  side,
  trackId,
}: {
  coverUrl?: string
  side: number
  trackId?: string
}) {
  const placeholder = (
    <Image
      systemName="music.note"
      font={64}
      foregroundStyle="rgba(255,255,255,0.6)"
      frame={{ width: side, height: side }}
      background="rgba(255,255,255,0.12)"
      clipShape={{ type: "rect", cornerRadius: 18 }}
    />
  )
  return (
    <VStack frame={{ maxWidth: "infinity" }}>
      {coverUrl ? (
        <Image
          key={`cover-${trackId ?? coverUrl}`}
          imageUrl={coverUrl}
          resizable={true}
          scaleToFill={true}
          frame={{ width: side, height: side }}
          clipShape={{ type: "rect", cornerRadius: 18 }}
          shadow={{ color: "rgba(0,0,0,0.5)", radius: 18, y: 8 }}
          placeholder={placeholder}
        />
      ) : (
        placeholder
      )}
    </VStack>
  )
}

function CircleIcon({ systemName, tint }: { systemName: string; tint: Color }) {
  return (
    <Image
      systemName={systemName}
      font={17}
      foregroundStyle={tint}
      frame={{ width: 40, height: 40 }}
      background="rgba(255,255,255,0.15)"
      clipShape="circle"
    />
  )
}
