import { Button, HStack, Image, Spacer } from "scripting"
import {
  CyclePlayModeIntent,
  NextTrackIntent,
  PreviousTrackIntent,
  TogglePlaybackIntent,
} from "../widget_actions"
import { WidgetPlayMode } from "./types"

const CONTROL = "white"
const MUTED = "tertiaryLabel"

function modeIcon(mode?: WidgetPlayMode): string {
  switch (mode) {
    case "shuffle":
      return "shuffle"
    case "repeat-one":
      return "repeat.1"
    case "repeat-all":
      return "repeat"
    default:
      return "repeat"
  }
}

export function TransportRow({
  canPrev,
  canNext,
  isPlaying,
  playMode,
  compact = false,
  showMode = true,
}: {
  canPrev: boolean
  canNext: boolean
  isPlaying: boolean
  playMode?: WidgetPlayMode
  compact?: boolean
  showMode?: boolean
}) {
  const playSize = compact ? 26 : 30
  const skipSize = compact ? 16 : 18
  const modeSize = compact ? 14 : 15
  const shuffleActive = playMode === "shuffle"
  const repeatActive = playMode === "repeat-all" || playMode === "repeat-one"
  const rightModeIcon = modeIcon(playMode)

  return (
    <HStack spacing={0} frame={{ maxWidth: Infinity }}>
      {showMode ? (
        <Button intent={CyclePlayModeIntent(undefined)} buttonStyle="plain">
          <Image
            systemName="shuffle"
            font={modeSize}
            foregroundStyle={shuffleActive ? CONTROL : MUTED}
          />
        </Button>
      ) : (
        <Image systemName="shuffle" font={modeSize} foregroundStyle={MUTED} opacity={0} />
      )}

      <Spacer />

      {canPrev ? (
        <Button intent={PreviousTrackIntent(undefined)} buttonStyle="plain">
          <Image systemName="backward.fill" font={skipSize} foregroundStyle={CONTROL} />
        </Button>
      ) : (
        <Image systemName="backward.fill" font={skipSize} foregroundStyle={MUTED} />
      )}

      <Spacer />

      <Button intent={TogglePlaybackIntent(undefined)} buttonStyle="plain">
        <Image
          systemName={isPlaying ? "pause.fill" : "play.fill"}
          font={playSize}
          foregroundStyle={CONTROL}
        />
      </Button>

      <Spacer />

      {canNext ? (
        <Button intent={NextTrackIntent(undefined)} buttonStyle="plain">
          <Image systemName="forward.fill" font={skipSize} foregroundStyle={CONTROL} />
        </Button>
      ) : (
        <Image systemName="forward.fill" font={skipSize} foregroundStyle={MUTED} />
      )}

      <Spacer />

      {showMode ? (
        <Button intent={CyclePlayModeIntent(undefined)} buttonStyle="plain">
          <Image
            systemName={rightModeIcon === "shuffle" ? "repeat" : rightModeIcon}
            font={modeSize}
            foregroundStyle={
              repeatActive || rightModeIcon === "repeat.1" ? CONTROL : MUTED
            }
          />
        </Button>
      ) : (
        <Image systemName="repeat" font={modeSize} foregroundStyle={MUTED} opacity={0} />
      )}
    </HStack>
  )
}

export function CircularPlayButton({ isPlaying }: { isPlaying: boolean }) {
  return (
    <Button intent={TogglePlaybackIntent(undefined)} buttonStyle="plain">
      <Image
        systemName={isPlaying ? "pause.circle.fill" : "play.circle.fill"}
        font={34}
        foregroundStyle={CONTROL}
      />
    </Button>
  )
}
