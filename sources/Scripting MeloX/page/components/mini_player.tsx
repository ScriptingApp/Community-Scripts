import { Button, HStack, Image, Spacer, Text, VStack, useColorScheme } from "scripting"
import { player } from "../../class/player"
import { usePlayerState } from "../../class/player_state"
import { ACCENT } from "../../class/theme"

/**
 * Bottom accessory mini bar.
 *
 * tabViewBottomAccessory often resolves semantic label colors as white even in
 * system light mode (liquid-glass chrome). Pin explicit high-contrast colors
 * from the real color scheme instead of "label" / secondaryLabel.
 */
export function MiniPlayer({ onTap }: { onTap?: () => void } = {}) {
  const scheme = useColorScheme()
  const dark = scheme === "dark"
  // Explicit RGBA — semantic Color tokens are unreliable inside the accessory.
  const titleColor = dark ? "rgba(255,255,255,0.95)" : "rgba(28,28,30,1)"
  const dimColor = dark ? "rgba(255,255,255,0.58)" : "rgba(60,60,67,0.72)"
  const faintColor = dark ? "rgba(255,255,255,0.34)" : "rgba(60,60,67,0.36)"
  const chipBg = dark ? "rgba(255,255,255,0.12)" : "rgba(120,120,128,0.16)"

  const { isPlaying, currentMusic, queue, currentIndex, playMode, state } = usePlayerState()
  const loops = playMode === "repeat-all" || playMode === "shuffle"
  const busy = state === "loading"
  const hasNext = !busy && (loops || currentIndex < queue.length - 1)

  if (!currentMusic) {
    return (
      <HStack
        padding={{ horizontal: 16, vertical: 10 }}
        contentShape="rect"
        onTapGesture={onTap}
        preferredColorScheme={scheme}
      >
        <Text foregroundStyle={dimColor}>未在播放</Text>
        <Spacer />
      </HStack>
    )
  }

  const placeholder = (
    <Image
      systemName="music.note"
      frame={{ width: 40, height: 40 }}
      foregroundStyle={dimColor}
      background={chipBg}
      clipShape={{ type: "rect", cornerRadius: 6 }}
    />
  )

  return (
    <HStack
      spacing={12}
      padding={{ horizontal: 16, vertical: 8 }}
      contentShape="rect"
      onTapGesture={onTap}
      preferredColorScheme={scheme}
    >
      {currentMusic.coverUrl ? (
        <Image
          key={`mini-cover-${currentMusic.id}`}
          imageUrl={currentMusic.coverUrl}
          resizable={true}
          scaleToFill={true}
          frame={{ width: 40, height: 40 }}
          clipShape={{ type: "rect", cornerRadius: 6 }}
          placeholder={placeholder}
        />
      ) : (
        placeholder
      )}
      <VStack alignment="leading" spacing={2} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        <Text lineLimit={1} font="subheadline" fontWeight="semibold" foregroundStyle={titleColor}>
          {currentMusic.title}
        </Text>
        <Text lineLimit={1} font="caption" foregroundStyle={dimColor}>
          {currentMusic.artist}
        </Text>
      </VStack>
      <Button
        buttonStyle="plain"
        tint={ACCENT}
        action={() => {
          if (isPlaying) void player.pause()
          else void player.play()
        }}
      >
        <Image
          systemName={isPlaying ? "pause.fill" : "play.fill"}
          foregroundStyle={ACCENT}
        />
      </Button>
      <Button
        buttonStyle="plain"
        tint={ACCENT}
        action={() => void player.next()}
        disabled={!hasNext}
      >
        <Image
          systemName="forward.fill"
          foregroundStyle={hasNext ? ACCENT : faintColor}
        />
      </Button>
    </HStack>
  )
}
