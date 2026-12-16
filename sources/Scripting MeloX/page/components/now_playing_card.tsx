import {
  Button,
  HStack,
  Image,
  Spacer,
  Text,
  VStack,
  ZStack,
  useColorScheme,
} from "scripting"
import { favorites, useFavorite } from "../../class/favorites"
import { isVipTrack } from "../../class/models"
import { nextPlayMode, playModeIcon } from "../../class/play_mode"
import { player } from "../../class/player"
import { usePlayerState } from "../../class/player_state"
import { ACCENT, surfacePalette } from "../../class/theme"
import { VipBadge } from "./vip_badge"

/**
 * Medium-widget language: left art, right meta, transport row.
 * Follows system light/dark via surfacePalette — no forced dark chrome.
 * Stays on Home — no navigation into the full player (layout incomplete there).
 */
export function NowPlayingCard() {
  const scheme = useColorScheme()
  const c = surfacePalette(scheme)
  const { currentMusic, isPlaying, playMode, state, queue, currentIndex } = usePlayerState()
  const favorite = useFavorite(currentMusic)
  const busy = state === "loading"
  const loops = playMode === "repeat-all" || playMode === "shuffle"
  const hasPrev = !busy && (loops || currentIndex > 0)
  const hasNext = !busy && (loops || currentIndex < queue.length - 1)

  const status = !currentMusic
    ? "MeloX"
    : busy
      ? "解析中…"
      : state === "error"
        ? "播放失败"
        : isPlaying
          ? "正在播放"
          : "已暂停"

  const title = currentMusic?.title ?? "未在播放"
  const artist = currentMusic?.artist ?? "从下方内容开播，或进入资料库"
  const coverSize = 84
  const coverShape = { type: "rect" as const, cornerRadius: 12 }

  const coverPlaceholder = (
    <ZStack frame={{ width: coverSize, height: coverSize }} clipShape={coverShape}>
      <Image
        systemName="music.note"
        font={34}
        foregroundStyle={c.coverPlaceholderFg}
        frame={{ width: coverSize, height: coverSize }}
        background={c.coverPlaceholderBg}
      />
    </ZStack>
  )

  async function toggleFavorite() {
    if (!currentMusic) return
    try {
      await favorites.toggle(currentMusic)
    } catch (e) {
      await Dialog.alert({ title: "操作失败", message: `无法更新收藏状态\n${String(e)}` })
    }
  }

  function cycleMode() {
    player.setPlayMode(nextPlayMode(playMode))
  }

  const shuffleOn = playMode === "shuffle"
  const repeatOn = playMode === "repeat-all" || playMode === "repeat-one"
  const rightMode = playMode === "shuffle" ? "repeat" : playModeIcon(playMode)

  const meta = (
    <HStack spacing={14} alignment="center" frame={{ maxWidth: "infinity", alignment: "leading" }}>
      {currentMusic?.coverUrl ? (
        <Image
          key={`home-cover-${currentMusic.id}`}
          imageUrl={currentMusic.coverUrl}
          resizable={true}
          scaleToFill={true}
          frame={{ width: coverSize, height: coverSize }}
          clipShape={coverShape}
          placeholder={coverPlaceholder}
        />
      ) : (
        coverPlaceholder
      )}

      <VStack alignment="leading" spacing={5} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        <Text
          font="caption2"
          fontWeight="semibold"
          foregroundStyle={c.soft}
          lineLimit={1}
          textCase="uppercase"
        >
          {status}
        </Text>

        <HStack spacing={6} alignment="center" frame={{ maxWidth: "infinity", alignment: "leading" }}>
          <Text font="headline" fontWeight="bold" foregroundStyle={c.control} lineLimit={2}>
            {title}
          </Text>
          {currentMusic && isVipTrack(currentMusic) ? <VipBadge /> : null}
        </HStack>

        <HStack spacing={8} alignment="center" frame={{ maxWidth: "infinity", alignment: "leading" }}>
          <Text font="subheadline" foregroundStyle={c.textDim} lineLimit={1}>
            {artist}
          </Text>
          <Spacer />
          {currentMusic ? (
            <Button
              buttonStyle="plain"
              action={() => {
                void toggleFavorite()
              }}
            >
              <Image
                systemName={favorite ? "heart.fill" : "heart"}
                font={17}
                foregroundStyle={favorite ? ACCENT : c.muted}
              />
            </Button>
          ) : null}
        </HStack>
      </VStack>
    </HStack>
  )

  return (
    <VStack
      spacing={14}
      padding={14}
      frame={{ maxWidth: "infinity" }}
      background={c.cardBg}
      clipShape={{ type: "rect", cornerRadius: 18 }}
    >
      {meta}

      {currentMusic ? (
        <HStack spacing={0} frame={{ maxWidth: "infinity" }} padding={{ horizontal: 4 }}>
          <Button buttonStyle="plain" action={cycleMode}>
            <Image
              systemName="shuffle"
              font={15}
              foregroundStyle={shuffleOn ? c.control : c.muted}
            />
          </Button>
          <Spacer />
          <Button
            buttonStyle="plain"
            disabled={!hasPrev}
            action={() => {
              void player.previous()
            }}
          >
            <Image
              systemName="backward.fill"
              font={18}
              foregroundStyle={hasPrev ? c.control : c.muted}
            />
          </Button>
          <Spacer />
          <Button
            buttonStyle="plain"
            action={() => {
              if (isPlaying) void player.pause()
              else void player.play()
            }}
          >
            <ZStack
              frame={{ width: 46, height: 46 }}
              background={c.playBtnBg}
              clipShape="circle"
            >
              <Image
                systemName={isPlaying ? "pause.fill" : "play.fill"}
                font={20}
                foregroundStyle={c.control}
              />
            </ZStack>
          </Button>
          <Spacer />
          <Button
            buttonStyle="plain"
            disabled={!hasNext}
            action={() => {
              void player.next()
            }}
          >
            <Image
              systemName="forward.fill"
              font={18}
              foregroundStyle={hasNext ? c.control : c.muted}
            />
          </Button>
          <Spacer />
          <Button buttonStyle="plain" action={cycleMode}>
            <Image
              systemName={rightMode}
              font={15}
              foregroundStyle={repeatOn ? c.control : c.muted}
            />
          </Button>
        </HStack>
      ) : (
        <HStack frame={{ maxWidth: "infinity" }}>
          <Button
            title={queue.length > 0 ? "继续播放" : "暂无队列"}
            disabled={queue.length === 0}
            buttonStyle="borderedProminent"
            tint={ACCENT}
            controlSize="regular"
            action={() => {
              if (queue.length === 0) return
              const index = Math.max(0, Math.min(currentIndex, queue.length - 1))
              void player.playTracks(queue, index)
            }}
          />
          <Spacer />
        </HStack>
      )}
    </VStack>
  )
}
