import {
  HStack,
  Image,
  LiveActivity,
  LiveActivityUI,
  LiveActivityUIBuilder,
  LiveActivityUIExpandedCenter,
  LiveActivityUIExpandedLeading,
  LiveActivityUIExpandedTrailing,
  Spacer,
  Text,
  VStack,
} from "scripting"

/**
 * Lock Screen / Dynamic Island lyrics.
 *
 * ActivityKit budgets how often a Live Activity may refresh, so this is
 * deliberately line-level rather than per-syllable: it updates once when the
 * active lyric line changes, not on a render timer. Fast songs will therefore
 * lag slightly behind the in-app canvas — that is inherent to the platform,
 * not something the content shape can fix.
 */
export type LyricsActivityState = {
  title: string
  artist: string
  /** Currently sung line, or a placeholder when the song has no lyrics. */
  line: string
  /** Upcoming line, shown dimmed. Empty when unknown or at the end. */
  nextLine: string
  /** Translation of the current line, if the user has translations on. */
  translation: string
  /** App-Group-relative artwork path; Live Activities cannot read iCloud. */
  coverPath: string
  playing: boolean
}

function ContentView(state: LyricsActivityState) {
  return (
    <HStack
      spacing={12}
      padding={{ horizontal: 16, vertical: 12 }}
      activityBackgroundTint={{ light: "clear", dark: "clear" }}
    >
      {state.coverPath ? (
        <Image
          filePath={state.coverPath}
          resizable
          scaleToFill
          frame={{ width: 52, height: 52 }}
          clipShape={{ type: "rect", cornerRadius: 8 }}
        />
      ) : (
        <Image
          systemName="music.note"
          font={22}
          foregroundStyle="secondaryLabel"
          frame={{ width: 52, height: 52 }}
        />
      )}
      <VStack alignment="leading" spacing={3}>
        <Text font="caption2" foregroundStyle="secondaryLabel" lineLimit={1}>
          {state.title}
          {state.artist ? ` · ${state.artist}` : ""}
        </Text>
        <Text font="headline" foregroundStyle="label" lineLimit={2}>
          {state.line}
        </Text>
        {state.translation ? (
          <Text font="caption" foregroundStyle="secondaryLabel" lineLimit={1}>
            {state.translation}
          </Text>
        ) : state.nextLine ? (
          <Text font="caption" foregroundStyle="tertiaryLabel" lineLimit={1}>
            {state.nextLine}
          </Text>
        ) : null}
      </VStack>
      <Spacer />
    </HStack>
  )
}

const builder: LiveActivityUIBuilder<LyricsActivityState> = (state) => (
  <LiveActivityUI
    content={<ContentView {...state} />}
    compactLeading={
      <Image
        systemName={state.playing ? "music.note" : "pause.fill"}
        foregroundStyle="systemPink"
      />
    }
    compactTrailing={
      <Text font="caption2" lineLimit={1} foregroundStyle="label">
        {compactLine(state.line)}
      </Text>
    }
    minimal={<Image systemName="music.note" foregroundStyle="systemPink" />}
  >
    <LiveActivityUIExpandedLeading>
      {state.coverPath ? (
        <Image
          filePath={state.coverPath}
          resizable
          scaleToFill
          frame={{ width: 44, height: 44 }}
          clipShape={{ type: "rect", cornerRadius: 6 }}
        />
      ) : (
        <Image systemName="music.note" font={20} foregroundStyle="secondaryLabel" />
      )}
    </LiveActivityUIExpandedLeading>
    <LiveActivityUIExpandedTrailing>
      <Image
        systemName={state.playing ? "waveform" : "pause.circle"}
        foregroundStyle="systemPink"
      />
    </LiveActivityUIExpandedTrailing>
    <LiveActivityUIExpandedCenter>
      <VStack alignment="leading" spacing={3} padding={{ horizontal: 4 }}>
        <Text font="caption2" foregroundStyle="secondaryLabel" lineLimit={1}>
          {state.title}
        </Text>
        <Text font="subheadline" fontWeight="semibold" foregroundStyle="label" lineLimit={2}>
          {state.line}
        </Text>
        {state.translation ? (
          <Text font="caption2" foregroundStyle="secondaryLabel" lineLimit={1}>
            {state.translation}
          </Text>
        ) : null}
      </VStack>
    </LiveActivityUIExpandedCenter>
  </LiveActivityUI>
)

/** The compact island region is a few characters wide; keep only a teaser. */
function compactLine(line: string): string {
  const text = line.trim()
  if (!text) return ""
  const chars = Array.from(text)
  return chars.length <= 6 ? text : `${chars.slice(0, 6).join("")}…`
}

export const LyricsLiveActivity = LiveActivity.register<LyricsActivityState>(
  "MeloXLyrics",
  builder,
)
