import { Button, Group, HStack, Spacer, Text, VStack, useEffect, useRef, useState } from "scripting"
import { currentLyricIndex } from "../../class/netease/lyrics"
import { LyricLine } from "../../class/netease/types"
import { player } from "../../class/player"
import { settings } from "../../class/settings"
import { LyricSelectionSheet } from "./lyric_share"
import {
  SynchronizedLyricCanvas,
  estimatedVisualRows,
  hasSyllableRomanization,
  lyricRowHeight,
} from "./synchronized_lyric_canvas"

/**
 * Full-height in-place lyrics view for the immersive player. Highlights the
 * active line, centers a window around it, and lets the user tap a line to seek.
 */
export function InlineLyrics({
  lyrics,
  currentTime: playbackTime,
  height,
  trackId,
  isPlaying,
  trackTitle = "",
  trackArtist = "",
}: {
  lyrics: LyricLine[]
  currentTime: number
  height: number
  trackId: string
  isPlaying: boolean
  trackTitle?: string
  trackArtist?: string
}) {
  const [shareAnchorMs, setShareAnchorMs] = useState<number | undefined>(undefined)
  const [sharing, setSharing] = useState(false)
  // Positive offset delays the lyrics relative to audio, matching the LRC
  // `[offset:]` sign convention. The whole view runs on the shifted clock; only
  // seek converts back to real playback time.
  // The player mounts this view with a per-track key, so reading the stored
  // offset once at mount is enough.
  const [offsetMs, setOffsetMs] = useState(() => settings.getLyricsOffsetMs(trackId))
  const currentTime = playbackTime - offsetMs / 1000
  const [timelineTime, setTimelineTime] = useState(currentTime)
  const motionEnabled = settings.getLyricsMotionMode() === "full"
  const previousSampleRef = useRef(currentTime)
  const previousPlayingRef = useRef(isPlaying)
  const previousTrackRef = useRef(trackId)
  const sampleObservedAtRef = useRef(Date.now())
  const [transitionSuppressedUntil, setTransitionSuppressedUntil] = useState(0)
  const renderDiscontinuity = previousPlayingRef.current !== isPlaying
    || previousTrackRef.current !== trackId
  /** `deltaMs === 0` resets the track back to the unshifted timeline. */
  const adjustOffset = (deltaMs: number) => {
    const next = deltaMs === 0
      ? 0
      : Math.max(-5000, Math.min(5000, offsetMs + deltaMs))
    if (next === offsetMs) return
    settings.setLyricsOffsetMs(trackId, next)
    setOffsetMs(next)
    setTransitionSuppressedUntil(Date.now() + 80)
    setTimelineTime(playbackTime - next / 1000)
  }
  useEffect(() => {
    if (!isPlaying) return
    const timelineMs = Math.max(0, timelineTime * 1000)
    const active = currentLyricIndex(lyrics, timelineMs / 1000)
    const activeLine = active >= 0 ? lyrics[active] : undefined
    const upcomingStart = lyrics
      .filter((line) => line.kind === "lyric" && !line.isBackground && line.startMs > timelineMs + 1)
      .reduce<number | undefined>((minimum, line) =>
        minimum == null ? line.startMs : Math.min(minimum, line.startMs), undefined)
    const activeEnd = activeLine
      ? (() => {
          const explicitEnd = activeLine.durationMs != null
            ? activeLine.startMs + activeLine.durationMs
            : Infinity
          const nextStart = lyrics
            .slice(active + 1)
            .find((line) => line.kind === "lyric" && !line.isBackground)?.startMs ?? Infinity
          const switchAt = Math.min(explicitEnd, nextStart - 50)
          return Number.isFinite(switchAt) ? switchAt : undefined
        })()
      : undefined
    const handoffStart = activeEnd != null ? activeEnd - 180 : undefined
    const translationStart = activeLine?.translation
      ? activeLine.startMs + 120
      : undefined
    const countdownBoundaries = upcomingStart != null
      ? [upcomingStart - 3000, upcomingStart - 2000, upcomingStart - 1000]
      : []
    const nextBoundary = [
      upcomingStart != null ? upcomingStart - 50 : undefined,
      activeEnd,
      handoffStart,
      translationStart,
      ...countdownBoundaries,
    ]
      .filter((value): value is number => value != null && value > timelineMs)
      .sort((a, b) => a - b)[0]
    if (nextBoundary == null) return
    const delayMs = Math.max(0, nextBoundary - timelineMs)
    const deadline = Date.now() + delayMs
    const timer = setTimeout(() => {
      const now = Date.now()
      // Do not advance on wall clock when the authoritative player clock has
      // stopped reporting samples (buffering/background stall).
      if (now - sampleObservedAtRef.current > 900) return
      const latenessMs = Math.max(0, now - deadline)
      setTimelineTime((previous) => Math.max(previous, (nextBoundary + latenessMs) / 1000))
    }, delayMs)
    return () => clearTimeout(timer)
  }, [timelineTime, isPlaying, trackId, lyrics])

  useEffect(() => {
    const previousSample = previousSampleRef.current
    const previousPlaying = previousPlayingRef.current
    const previousTrack = previousTrackRef.current
    const now = Date.now()
    const elapsedSeconds = Math.max(0, now - sampleObservedAtRef.current) / 1000
    const expectedPosition = previousSample + (previousPlaying ? elapsedSeconds : 0)
    const sampleError = currentTime - expectedPosition
    const playingChanged = previousPlaying !== isPlaying
    const trackChanged = previousTrack !== trackId
    previousPlayingRef.current = isPlaying
    previousTrackRef.current = trackId
    previousSampleRef.current = currentTime
    sampleObservedAtRef.current = now
    const seekLikeJump = trackChanged || Math.abs(sampleError) >= 0.25
    if (seekLikeJump || playingChanged) {
      setTransitionSuppressedUntil(now + 80)
    }
    setTimelineTime((previous) => {
      if (!isPlaying) return currentTime
      const sampleJump = currentTime - previousSample
      const drift = currentTime - previous
      // Regular small-latency samples never pull a boundary backwards. A clearly
      // stalled/incorrect wall-clock lead is authoritative and snaps back.
      const stalledLead = sampleJump < 0.02 && drift < -0.75
      return seekLikeJump || stalledLead ? currentTime : Math.max(previous, currentTime)
    })
  }, [currentTime, isPlaying, trackId])

  useEffect(() => {
    if (transitionSuppressedUntil <= 0) return
    const remaining = Math.max(0, transitionSuppressedUntil - Date.now())
    const timer = setTimeout(() => setTransitionSuppressedUntil(0), remaining)
    return () => clearTimeout(timer)
  }, [transitionSuppressedUntil])

  const activeIndex = currentLyricIndex(lyrics, timelineTime)
  const previousActiveIndexRef = useRef(activeIndex)
  const activeLineChanged = previousActiveIndexRef.current !== activeIndex
  useEffect(() => {
    if (!activeLineChanged) return
    previousActiveIndexRef.current = activeIndex
    setTransitionSuppressedUntil(Date.now() + 80)
  }, [activeIndex, activeLineChanged])

  const lyricIndices = lyrics
    .map((line, index) => line.kind === "lyric" ? index : -1)
    .filter((index) => index >= 0)

  if (lyricIndices.length === 0) {
    return (
      <VStack frame={{ maxWidth: "infinity", height }}>
        <Text font="headline" foregroundStyle="rgba(255,255,255,0.6)">
          暂无歌词
        </Text>
      </VStack>
    )
  }

  const upcomingPosition = lyricIndices.findIndex((index) => lyrics[index].startMs > timelineTime * 1000)
  const upcomingLyricIndex = upcomingPosition >= 0 ? lyricIndices[upcomingPosition] : -1
  const upcomingLine = upcomingLyricIndex >= 0 ? lyrics[upcomingLyricIndex] : undefined
  const previousLyricIndex = upcomingPosition > 0 ? lyricIndices[upcomingPosition - 1] : -1
  const previousLine = previousLyricIndex >= 0 ? lyrics[previousLyricIndex] : undefined
  const previousOfficialEndMs = previousLine?.timingSource === "official"
    ? previousLine.syllables[previousLine.syllables.length - 1]?.endMs
      ?? (previousLine.durationMs != null ? previousLine.startMs + previousLine.durationMs : undefined)
    : undefined
  const gapStartMs = previousLine ? previousOfficialEndMs : 0
  const upcomingRemainingMs = upcomingLine ? upcomingLine.startMs - timelineTime * 1000 : Infinity
  const longGapMode = activeIndex < 0
    && upcomingLine?.timingSource === "official"
    && gapStartMs != null
    && upcomingLine.startMs - gapStartMs >= 4000
    && timelineTime * 1000 >= gapStartMs - 50
    && upcomingRemainingMs > 50
  const countdownMode = longGapMode && upcomingRemainingMs <= 3000
  const countdownStage = !countdownMode || upcomingRemainingMs > 3000
    ? 0
    : upcomingRemainingMs > 2000
      ? 1
      : upcomingRemainingMs > 1000 ? 2 : 3
  const activePosition = activeIndex >= 0
    ? lyricIndices.indexOf(activeIndex)
    : upcomingPosition >= 0
      ? upcomingPosition
      : lyricIndices.length - 1
  const compact = height < 300
  const visibleLines = lyricIndices.map((index) => lyrics[index])
  const hasTranslation = visibleLines.some((line) => !!line.translation?.trim())
  const textCharacters = visibleLines.reduce((count, line) =>
    count + Array.from(line.text).filter((character) => !/\s/u.test(character)).length, 0)
  const cjkCharacters = visibleLines.reduce((count, line) =>
    count + (line.text.match(/[\p{Script=Han}]/gu)?.length || 0), 0)
  const denseCjk = !hasTranslation && textCharacters > 0 && cjkCharacters / textCharacters >= 0.7
  // Duet layout only makes sense when the document actually names two voices.
  const duetEnabled = visibleLines.some((line) => line.agent === "secondary")
  const anchorPosition = Math.max(0, activePosition)
  // Keep neighbouring lyric blocks visually connected without merging their
  // glyph bounds. Translation spacing is handled inside each block.
  const rowSpacing = denseCjk ? (compact ? 3 : 5) : (compact ? 5 : 7)
  const inactiveFontSize = denseCjk ? 23 : 25
  const topInset = compact ? 28 : 36
  const bottomInset = compact ? 12 : 20
  const contentHeight = Math.max(1, height - topInset - bottomInset)
  // Fill the viewport by measured block height instead of hard-coded row counts.
  // The counts were calibrated against the old fixed 16/22pt canvas padding and
  // would otherwise leave a large unused strip once rows became tighter.
  // Must mirror the per-row font decision in the render loop below, otherwise
  // the fill budget and the real layout disagree and the viewport over/underfills.
  const rowFontSize = (line: LyricLine, base: number) =>
    line.isBackground ? Math.round(base * 0.72) : base
  const blockHeight = (line: LyricLine, base: number) => {
    const fontSize = rowFontSize(line, base)
    const rows = estimatedVisualRows(line, fontSize)
    const roman = line.syllables.length > 0 && hasSyllableRomanization(line)
    const glyphHeight = lyricRowHeight(fontSize, roman) + (rows - 1) * fontSize * 1.18
    const lineRomanization = !roman && line.romanization?.trim() ? 16 : 0
    return glyphHeight + lineRomanization + (line.translation?.trim() ? 19 : 0)
  }
  // Keep the active/upcoming line inside a fixed safe viewport. Previous-row
  // negative camera offsets depend on estimated mixed Text/Canvas heights and
  // can clip the active row mid-glyph, so only retain the forward preload.
  const filledStart = anchorPosition
  // Filling purely by height can stack a dozen short CJK rows, which reads as
  // noise rather than context. Cap the forward preload.
  const maximumRows = compact ? 5 : 7
  let usedHeight = 0
  let filledEnd = filledStart
  while (filledEnd < lyricIndices.length && filledEnd - filledStart < maximumRows) {
    const line = lyrics[lyricIndices[filledEnd]]
    const fontSize = filledEnd === anchorPosition ? 34 : inactiveFontSize
    const next = usedHeight + (filledEnd > filledStart ? rowSpacing : 0) + blockHeight(line, fontSize)
    if (filledEnd > filledStart && next > contentHeight) break
    usedHeight = next
    filledEnd += 1
  }
  const visibleIndices = lyricIndices.slice(filledStart, filledEnd)
  const gap = activeIndex < 0
  const activeLine = activeIndex >= 0 ? lyrics[activeIndex] : undefined
  const nextLyricStartMs = activeIndex >= 0
    ? lyrics.slice(activeIndex + 1).find((line) => line.kind === "lyric" && !line.isBackground)?.startMs
    : undefined
  const explicitActiveEndMs = activeLine?.durationMs != null
    ? activeLine.startMs + activeLine.durationMs
    : undefined
  const activeSwitchMs = Math.min(
    explicitActiveEndMs ?? Infinity,
    nextLyricStartMs != null ? nextLyricStartMs - 50 : Infinity,
  )
  const handoffEndMs = Number.isFinite(activeSwitchMs) ? activeSwitchMs : undefined
  const handoffActive = handoffEndMs != null
    && timelineTime * 1000 >= handoffEndMs - 180
    && timelineTime * 1000 <= handoffEndMs

  return (
    <VStack
      alignment="leading"
      spacing={0}
      frame={{ maxWidth: "infinity", height, alignment: "topLeading" }}
      sheet={{
        isPresented: sharing,
        onChanged: setSharing,
        content: (
          <LyricSelectionSheet
            lyrics={lyrics}
            title={trackTitle}
            artist={trackArtist}
            initialStartMs={shareAnchorMs}
            onDismiss={() => setSharing(false)}
          />
        ),
      }}
    >
      <HStack
        spacing={10}
        frame={{ maxWidth: "infinity", height: topInset, alignment: "bottomLeading" }}
        opacity={countdownMode ? 1 : 0}
      >
        {[1, 2, 3].map((dot) => {
          const dotActive = countdownStage >= dot
          return (
            <Text
              key={`countdown-${dot}`}
              font={24}
              bold={true}
              foregroundStyle="white"
              opacity={dotActive ? 0.92 : 0.24}
              scaleEffect={{ x: dotActive ? 1 : 0.84, y: dotActive ? 1 : 0.84 }}
              animation={renderDiscontinuity || transitionSuppressedUntil > 0
                ? undefined
                : {
                    animation: Animation.smooth({ duration: motionEnabled ? 0.2 : 0.01 }),
                    value: dotActive,
                  }}
            >
              ●
            </Text>
          )
        })}
      </HStack>
      <VStack
        alignment="leading"
        spacing={0}
        frame={{ maxWidth: "infinity", height: contentHeight, alignment: "topLeading" }}
      >
        <VStack
          alignment="leading"
          spacing={rowSpacing}
          frame={{ maxWidth: "infinity", alignment: "leading" }}
        >
      {visibleIndices.map((index) => {
        const line = lyrics[index]
        const position = lyricIndices.indexOf(index)
        const active = index === activeIndex
        const leading = position === anchorPosition
        const emphasized = active || leading
        const beforeAnchor = position < anchorPosition
        // Background harmony rows read as a quieter echo of their host line and
        // never take the full emphasized size.
        const backgroundRow = line.isBackground === true
        const baseFontSize = emphasized ? 34 : inactiveFontSize
        const lineFontSize = rowFontSize(line, baseFontSize)
        const trailing = duetEnabled && line.agent === "secondary"
        const romanized = line.syllables.length > 0 && hasSyllableRomanization(line)
        const distance = Math.abs(position - anchorPosition)
        const nextAfterActive = activeIndex >= 0 && position === anchorPosition + 1
        const opacity = active
          ? handoffActive ? 0.88 : 1
          : nextAfterActive && handoffActive
            ? 0.68
            : leading
              ? gap ? 0.7 : 0.82
              : beforeAnchor
                ? 0.16
                : distance <= 1 ? 0.48 : distance === 2 ? 0.3 : 0.18
        const rowOpacity = backgroundRow ? opacity * 0.78 : opacity
        // Focus cascade: rows further from the anchor settle slightly later.
        // Delay only staggers the existing opacity animation, so the fixed
        // viewport, row order and boundaries are untouched.
        const cascadeDelay = motionEnabled ? Math.min(distance, 4) * 0.03 : 0
        const translationReady = !active || timelineTime * 1000 >= line.startMs + 120
        const translationOpacity = active
          ? translationReady ? handoffActive ? 0.78 : 1 : 0
          : 1
        // Font size already expresses focus. Avoid a second geometry expansion
        // fighting the row-height/layout animation.
        const scale = 1
        return (
          <VStack
            key={`${trackId}:${line.startMs}:${index}:${lineFontSize}`}
            alignment={trailing ? "trailing" : "leading"}
            spacing={0}
            frame={{ maxWidth: "infinity", alignment: trailing ? "trailing" : "leading" }}
            opacity={rowOpacity}
            animation={activeLineChanged || renderDiscontinuity || transitionSuppressedUntil > 0
              ? undefined
              : {
                  animation: Animation.smooth({ duration: 0.2 }).delay(cascadeDelay),
                  value: rowOpacity,
                }}
            scaleEffect={{ x: scale, y: scale, anchor: "leading" }}
            onTapGesture={() => {
              setTransitionSuppressedUntil(Date.now() + 80)
              setTimelineTime(line.time)
              player.seek(Math.max(0, line.time + offsetMs / 1000))
            }}
            contextMenu={{
              menuItems: (
                <Group>
                  <Button
                    title="歌词早 0.5 秒"
                    systemImage="backward.fill"
                    action={() => adjustOffset(-500)}
                  />
                  <Button
                    title="歌词晚 0.5 秒"
                    systemImage="forward.fill"
                    action={() => adjustOffset(500)}
                  />
                  <Button
                    title={offsetMs === 0 ? "未校准" : `重置校准（${offsetMs > 0 ? "+" : ""}${(offsetMs / 1000).toFixed(1)}s）`}
                    systemImage="arrow.counterclockwise"
                    role={offsetMs === 0 ? undefined : "destructive"}
                    action={() => adjustOffset(0)}
                  />
                  <Button
                    title="分享歌词"
                    systemImage="square.and.arrow.up"
                    action={() => {
                      setShareAnchorMs(line.startMs)
                      setSharing(true)
                    }}
                  />
                </Group>
              ),
            }}
          >
            {line.syllables.length > 0 ? (
              <SynchronizedLyricCanvas
                line={line}
                trackId={trackId}
                currentTime={timelineTime}
                isPlaying={active && isPlaying}
                playbackActive={isPlaying}
                fontSize={lineFontSize}
                focused={active}
                motionEnabled={motionEnabled}
                trailing={trailing}
                showRomanization={romanized}
                dimmed={backgroundRow}
              />
            ) : (
              <Text
                font={lineFontSize}
                bold={true}
                foregroundStyle="white"
                multilineTextAlignment={trailing ? "trailing" : "leading"}
                lineLimit={2}
                frame={{ maxWidth: "infinity", alignment: trailing ? "trailing" : "leading" }}
              >
                {line.text || " "}
              </Text>
            )}
            {!romanized && line.romanization?.trim() ? (
              <Text
                font={13}
                foregroundStyle={active ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.3)"}
                multilineTextAlignment={trailing ? "trailing" : "leading"}
                lineLimit={1}
                frame={{ maxWidth: "infinity", alignment: trailing ? "trailing" : "leading" }}
              >
                {line.romanization}
              </Text>
            ) : null}
            {line.translation ? (
              <Text
                font={14}
                foregroundStyle={active ? "rgba(255,255,255,0.62)" : "rgba(255,255,255,0.38)"}
                opacity={translationOpacity}
                animation={activeLineChanged || renderDiscontinuity || transitionSuppressedUntil > 0
                  ? undefined
                  : { animation: Animation.smooth({ duration: 0.18 }), value: translationOpacity }}
                multilineTextAlignment={trailing ? "trailing" : "leading"}
                lineLimit={2}
                frame={{ maxWidth: "infinity", alignment: trailing ? "trailing" : "leading" }}
              >
                {line.translation}
              </Text>
            ) : null}
          </VStack>
        )
      })}
          <Spacer frame={{ height: bottomInset }} />
        </VStack>
      </VStack>
    </VStack>
  )
}
