import { Canvas, TimelineCanvas, useRef } from "scripting"
import { LyricLine } from "../../class/netease/types"
import {
  createLyricRenderClock,
  estimateLyricClockMs,
  ingestLyricClockSample,
  LyricClockSample,
} from "./lyric_clock"

// Vertical slack reserved around a single visual row, expressed as a fraction
// of the row's font size. Fixed point constants used to reserve ~30pt around a
// 34pt row, which dominated the perceived gap between lyric lines.
// 0.20 also makes the reveal/feather clip rect (baseline - 1.2em) land exactly
// on the canvas top edge, so highlight layers stay inside the allocated box.
export const TOP_SAFETY_RATIO = 0.2
export const BOTTOM_SAFETY_RATIO = 0.3
/** Romanization is drawn above the row at a fraction of the lyric font size. */
export const ROMAN_FONT_RATIO = 0.42
const ROMAN_ROW_RATIO = ROMAN_FONT_RATIO * 1.32

/** True when the line carries per-syllable transliteration worth drawing. */
export function hasSyllableRomanization(line: LyricLine): boolean {
  return line.syllables.some((syllable) => !!syllable.romanization?.trim())
}

/** Total height a single-visual-row lyric canvas occupies at a given size. */
export function lyricRowHeight(fontSize: number, withRomanization = false): number {
  const roman = withRomanization ? fontSize * ROMAN_ROW_RATIO : 0
  return fontSize * (1 + TOP_SAFETY_RATIO + BOTTOM_SAFETY_RATIO) + roman
}

/**
 * Conservative wrapped-row estimate shared by the canvas frame and the viewport
 * fill loop, so both agree on how much vertical space a line will take.
 */
export function estimatedVisualRows(line: LyricLine, fontSize: number): number {
  const availableWidth = Math.max(Device.screen.width - 64, 1)
  const text = line.syllables.length > 0
    ? line.syllables.map((syllable) => syllable.text).join("")
    : line.text
  const advance = graphemes(text).reduce((total, character) => {
    if (/\s/u.test(character)) return total + fontSize * 0.4
    if (/\p{Extended_Pictographic}/u.test(character)) return total + fontSize * 1.35
    return total + fontSize * 1.15
  }, 0)
  return Math.min(3, Math.max(1, Math.ceil(advance / availableWidth)))
}

type TimedGlyph = {
  text: string
  x: number
  baseline: number
  width: number
  startMs: number
  endMs: number
  line: number
}

type GlyphGroupKind = "han" | "word" | "space" | "other"

type TimedGlyphGroup = {
  kind: GlyphGroupKind
  glyphStart: number
  glyphEnd: number
  startMs: number
  endMs: number
  centerX: number
  baseline: number
}

/** A romanization run drawn above its syllable, centred on the syllable span. */
type RomanGlyph = {
  text: string
  x: number
  baseline: number
  fontSize: number
  startMs: number
  endMs: number
}

type CachedLayout = {
  key: string
  glyphs: TimedGlyph[]
  groups: TimedGlyphGroup[]
  romanGlyphs: RomanGlyph[]
  lineWidths: number[]
  fontSize: number
  visualLines: number
}

function lyricStrokeWidth(text: string): number {
  if (/\p{Script=Han}/u.test(text)) return 0.5
  if (/[\p{Script=Latin}\p{N}]/u.test(text)) return 0.4
  return 0.45
}

function drawWeightedText(ctx: any, text: string, x: number, baseline: number): void {
  // Keep numeric font metrics untouched. CJK needs slightly more reinforcement
  // than Latin glyphs, whose counters close up sooner under a simulated stroke.
  ctx.strokeStyle = ctx.fillStyle
  ctx.lineWidth = lyricStrokeWidth(text)
  ctx.lineJoin = "round"
  ctx.strokeText(text, x, baseline)
  ctx.fillText(text, x, baseline)
}

function drawFillText(ctx: any, text: string, x: number, baseline: number): void {
  ctx.fillText(text, x, baseline)
}

function graphemes(text: string): string[] {
  const Segmenter = (Intl as any).Segmenter
  if (typeof Segmenter === "function") {
    const segmenter = new Segmenter(undefined, { granularity: "grapheme" })
    return Array.from(segmenter.segment(text), (entry: any) => String(entry.segment))
  }
  return Array.from(text)
}

function glyphKind(text: string): GlyphGroupKind {
  if (/^\s+$/u.test(text)) return "space"
  if (/\p{Script=Han}/u.test(text)) return "han"
  if (/\u20E3/u.test(text)) return "other"
  if (/[\p{Script=Latin}\p{N}]/u.test(text)) return "word"
  return "other"
}

function isGlyphApostrophe(text: string): boolean {
  return text === "'" || text === "’"
}

function buildGlyphGroups(glyphs: TimedGlyph[]): TimedGlyphGroup[] {
  const groups: TimedGlyphGroup[] = []
  let index = 0
  while (index < glyphs.length) {
    const first = glyphs[index]
    let kind = glyphKind(first.text)
    const leadingApostropheWord = isGlyphApostrophe(first.text)
      && index + 1 < glyphs.length
      && glyphs[index + 1].line === first.line
      && glyphKind(glyphs[index + 1].text) === "word"
    if (leadingApostropheWord) kind = "word"
    let end = index + 1
    if (kind === "word") {
      while (end < glyphs.length && glyphs[end].line === first.line) {
        const nextKind = glyphKind(glyphs[end].text)
        if (nextKind === "word") {
          end += 1
          continue
        }
        if (isGlyphApostrophe(glyphs[end].text)) {
          const followedByWord = end + 1 < glyphs.length
            && glyphs[end + 1].line === first.line
            && glyphKind(glyphs[end + 1].text) === "word"
          const trailingWordApostrophe = end > index
            && glyphKind(glyphs[end - 1].text) === "word"
            && !followedByWord
          if (followedByWord || trailingWordApostrophe) {
            end += 1
            continue
          }
        }
        break
      }
    }
    // A truncated source glyph becomes punctuation and must not inherit the
    // word's motion envelope.
    if (first.text === "…") kind = "other"
    const last = glyphs[end - 1]
    groups.push({
      kind,
      glyphStart: index,
      glyphEnd: end,
      startMs: Math.min(first.startMs, last.endMs),
      endMs: Math.max(first.startMs, last.endMs),
      centerX: (first.x + last.x + last.width) / 2,
      baseline: first.baseline,
    })
    index = end
  }
  return groups
}

function clamp(value: number, lower = 0, upper = 1): number {
  return Math.min(Math.max(value, lower), upper)
}

function smootherStep(value: number): number {
  const progress = clamp(value)
  return progress * progress * progress * (progress * (progress * 6 - 15) + 10)
}

function motionEnvelope(playbackMs: number, group: TimedGlyphGroup): number {
  const duration = Math.max(group.endMs - group.startMs, 0)
  if (duration <= 0 || playbackMs < group.startMs || playbackMs >= group.endMs) return 0
  const normalized = clamp((playbackMs - group.startMs) / duration)
  if (duration < 320) {
    return normalized < 0.5
      ? smootherStep(normalized * 2)
      : smootherStep((1 - normalized) * 2)
  }
  const attack = Math.min(120 / duration, 0.25)
  const release = Math.min(160 / duration, 0.25)
  if (normalized < attack) return smootherStep(normalized / attack)
  if (normalized > 1 - release) return smootherStep((1 - normalized) / release)
  return 1
}

function upcomingFocus(playbackMs: number, glyph: TimedGlyph): number {
  return clamp((playbackMs - glyph.startMs + 220) / 220)
}

function continuityLight(playbackMs: number, glyph: TimedGlyph): {
  lead: number
  tail: number
} {
  const leadWindow = 60
  const tailWindow = 90
  const lead = playbackMs <= glyph.startMs
    ? smootherStep(1 - (glyph.startMs - playbackMs) / leadWindow)
    : 0
  const tail = playbackMs >= glyph.endMs
    ? smootherStep(1 - (playbackMs - glyph.endMs) / tailWindow)
    : 0
  return { lead: clamp(lead), tail: clamp(tail) }
}

function drawContinuityGlow(
  ctx: any,
  glyph: TimedGlyph,
  strength: number,
  fontSize: number,
): void {
  if (strength <= 0) return
  const lineBandHeight = fontSize * 1.18
  ctx.save()
  ctx.beginPath()
  // Clip the auxiliary light to this visual row's midpoint band. The glyph's
  // normal fill remains untouched, while shadow pixels can never bleed into an
  // adjacent wrapped row.
  ctx.rect(
    glyph.x - 3,
    glyph.baseline - lineBandHeight * 0.5,
    glyph.width + 6,
    lineBandHeight,
  )
  ctx.clip()
  ctx.shadowBlur = 3 + strength * 4
  ctx.shadowColor = `rgba(255,255,255,${0.08 + strength * 0.16})`
  ctx.fillStyle = `rgba(255,255,255,${0.04 + strength * 0.1})`
  drawFillText(ctx, glyph.text, glyph.x, glyph.baseline)
  ctx.restore()
}

function adaptiveRevealStep(value: number, durationMs: number): number {
  const progress = clamp(value)
  if (durationMs < 180) {
    // Very short phonemes need near-linear travel; a large ease would spend
    // most of their lifetime accelerating and then flash through the middle.
    return clamp(progress - Math.sin(progress * Math.PI * 2) * 0.025)
  }
  if (durationMs <= 700) {
    // Normal syllables keep a continuous, non-zero boundary velocity.
    return clamp(progress - Math.sin(progress * Math.PI * 2) * 0.08)
  }
  // Sustained phonemes enter the readable region a little earlier, then settle
  // gradually. The derivative remains positive, so the light never reverses.
  return clamp(progress + Math.sin(progress * Math.PI) * 0.085)
}

function revealFlow(playbackMs: number, glyph: TimedGlyph): {
  progress: number
  energy: number
} {
  if (playbackMs < glyph.startMs) return { progress: 0, energy: 0 }
  if (playbackMs >= glyph.endMs) return { progress: 1, energy: 0 }
  const duration = glyph.endMs - glyph.startMs
  if (duration <= 0) return { progress: 1, energy: 0 }
  const normalized = clamp((playbackMs - glyph.startMs) / duration)
  return {
    progress: adaptiveRevealStep(normalized, duration),
    // The middle of the sweep can carry a slightly wider, softer light edge;
    // it collapses back at timing boundaries and never changes lyric timing.
    energy: Math.sin(normalized * Math.PI) * (duration < 180 ? 0.55 : duration > 700 ? 1.08 : 1),
  }
}

function longToneStrength(
  line: LyricLine,
  group: TimedGlyphGroup,
  glyphs: TimedGlyph[],
): number {
  if (line.timingSource !== "official") return 0
  const duration = Math.max(group.endMs - group.startMs, 0)
  if (group.kind === "han") return duration >= 700 ? 1 : 0
  if (group.kind !== "word") return 0
  const visibleGlyphs = glyphs
    .slice(group.glyphStart, group.glyphEnd)
    .filter((glyph) => !/^\s+$/u.test(glyph.text))
  if (visibleGlyphs.length === 0) return 0
  const averageDuration = duration / visibleGlyphs.length
  // A long spelling is not necessarily a sustained note. Require the word to
  // be long overall and each visible glyph to receive genuinely extended time.
  return duration >= 900 && averageDuration >= 220 ? 0.62 : 0
}

function buildLayout(
  ctx: any,
  line: LyricLine,
  width: number,
  fontSize: number,
  maxVisualLines: number,
  key: string,
  options: { trailing: boolean; romanization: boolean } = { trailing: false, romanization: false },
): CachedLayout {
  const maximumWidth = Math.max(width - 4, 1)
  const glyphs: TimedGlyph[] = []
  const romanGlyphs: RomanGlyph[] = []
  // Index of the first glyph of each syllable, so romanization can be centred
  // over the exact span the syllable occupies after wrapping.
  const syllableSpans: Array<{ start: number; end: number; text: string }> = []
  let x = 0
  let visualLine = 0
  const syllables = line.syllables.length > 0
    ? line.syllables
    : [{ text: line.text, startMs: line.startMs, endMs: line.startMs + (line.durationMs || 1) }]
  const sourceClusters = syllables.flatMap((syllable) => graphemes(syllable.text))
  // Canvas px reads optically smaller than native SwiftUI points in this host.
  // Keep the active lyric at an Apple Music-sized floor instead of shrinking a
  // long line below its 23pt neighbours. Long text wraps to at most three rows.
  ctx.font = fontSize
  const baseWidth = sourceClusters.reduce((total, text) => total + Math.max(ctx.measureText(text).width, 0), 0)
  const requiredLines = Math.max(1, Math.ceil(baseWidth / maximumWidth))
  const minimumReadableSize = Math.min(26, fontSize)
  const effectiveFontSize = requiredLines > 3
    ? Math.min(fontSize, Math.max(minimumReadableSize, fontSize * 3 / requiredLines))
    : fontSize
  ctx.font = effectiveFontSize
  const visualFontSize = effectiveFontSize
  const lineHeight = visualFontSize * 1.18
  // Scripting's Canvas font metrics are most reliable with an alphabetic
  // baseline. Reserve explicit ascent/descent space instead of centering the
  // first row in a box that is smaller than the real glyph bounds.
  // CJK and bold glyph ascents can exceed the nominal font size in the native
  // Canvas host. Keep a generous top inset so the first visual row is never
  // clipped at the canvas boundary.
  const romanFontSize = visualFontSize * ROMAN_FONT_RATIO
  const romanBand = options.romanization ? visualFontSize * ROMAN_ROW_RATIO : 0
  const topSafety = visualFontSize * TOP_SAFETY_RATIO + romanBand
  const firstBaseline = topSafety + visualFontSize
  const lineWidths = [0, 0, 0]
  const ellipsisWidth = Math.max(ctx.measureText("…").width, 0)

  for (const syllable of syllables) {
    const clusters = graphemes(syllable.text)
    if (clusters.length === 0) continue
    const spanStart = glyphs.length
    const romanText = options.romanization ? syllable.romanization?.trim() ?? "" : ""
    const duration = Math.max(syllable.endMs - syllable.startMs, 0)
    for (let index = 0; index < clusters.length; index++) {
      const text = clusters[index]
      const measured = Math.max(ctx.measureText(text).width, 0)
      if (x > 0 && x + measured > maximumWidth && visualLine < maxVisualLines - 1) {
        visualLine += 1
        x = 0
      }
      if (visualLine === maxVisualLines - 1 && x > 0 && x + measured > maximumWidth) {
        if (glyphs.length > 0) {
          const previous = glyphs[glyphs.length - 1]
          previous.text = "…"
          previous.width = ellipsisWidth
          lineWidths[maxVisualLines - 1] = Math.min(maximumWidth, previous.x + ellipsisWidth)
        }
        // Truncated layouts drop romanization: the ellipsis makes the
        // syllable spans it would be centred over meaningless.
        const groups = buildGlyphGroups(glyphs)
        return {
          key,
          glyphs,
          groups,
          romanGlyphs: [],
          lineWidths,
          fontSize: effectiveFontSize,
          visualLines: maxVisualLines,
        }
      }
      const startMs = syllable.startMs + duration * index / clusters.length
      const endMs = index === clusters.length - 1
        ? syllable.endMs
        : syllable.startMs + duration * (index + 1) / clusters.length
      glyphs.push({
        text,
        x,
        baseline: firstBaseline + visualLine * lineHeight,
        width: measured,
        startMs,
        endMs,
        line: visualLine,
      })
      x += measured
      lineWidths[visualLine] = Math.max(lineWidths[visualLine], x)
    }
    if (romanText) syllableSpans.push({ start: spanStart, end: glyphs.length, text: romanText })
  }

  // Right-align duet parts and centre romanization only after every advance is
  // known, so the measured layout stays identical to the left-aligned case.
  if (options.trailing) {
    for (const glyph of glyphs) {
      glyph.x += Math.max(0, maximumWidth - lineWidths[glyph.line])
    }
  }
  if (options.romanization && syllableSpans.length > 0) {
    ctx.font = romanFontSize
    for (const span of syllableSpans) {
      const first = glyphs[span.start]
      const last = glyphs[span.end - 1]
      if (!first || !last) continue
      // A syllable split across a wrap gets its romanization on the first row.
      const rowGlyphs = glyphs.slice(span.start, span.end).filter((glyph) => glyph.line === first.line)
      if (rowGlyphs.length === 0) continue
      const spanStartX = rowGlyphs[0].x
      const spanEndX = rowGlyphs[rowGlyphs.length - 1].x + rowGlyphs[rowGlyphs.length - 1].width
      const romanWidth = Math.max(ctx.measureText(span.text).width, 0)
      const centred = spanStartX + (spanEndX - spanStartX - romanWidth) / 2
      romanGlyphs.push({
        text: span.text,
        x: Math.max(0, Math.min(centred, maximumWidth - romanWidth)),
        baseline: first.baseline - visualFontSize - romanBand * 0.18,
        fontSize: romanFontSize,
        startMs: rowGlyphs[0].startMs,
        endMs: rowGlyphs[rowGlyphs.length - 1].endMs,
      })
    }
    ctx.font = effectiveFontSize
  }

  // Apple Music-style lyrics are deliberately left aligned; measured advances
  // stay identical between the dim and highlighted layers.
  const groups = buildGlyphGroups(glyphs)
  return {
    key,
    glyphs,
    groups,
    romanGlyphs,
    lineWidths,
    fontSize: effectiveFontSize,
    visualLines: visualLine + 1,
  }
}

export function SynchronizedLyricCanvas({
  line,
  trackId,
  currentTime,
  isPlaying,
  playbackActive = isPlaying,
  fontSize = 34,
  focused = true,
  motionEnabled = true,
  trailing = false,
  showRomanization = false,
  dimmed = false,
}: {
  line: LyricLine
  trackId: string
  currentTime: number
  isPlaying: boolean
  playbackActive?: boolean
  fontSize?: number
  focused?: boolean
  motionEnabled?: boolean
  /** Right-align the row for the flipped duet voice. */
  trailing?: boolean
  showRomanization?: boolean
  /** Background harmony rows draw at reduced opacity. */
  dimmed?: boolean
}) {
  const clockRef = useRef(createLyricRenderClock())
  const sampleRef = useRef<LyricClockSample>({
    trackId,
    positionMs: Math.max(0, currentTime * 1000),
    playing: isPlaying,
    revision: 0,
  })
  const nextPositionMs = Math.max(0, currentTime * 1000)
  const previousSample = sampleRef.current
  if (
    previousSample.trackId !== trackId ||
    previousSample.playing !== isPlaying ||
    previousSample.positionMs !== nextPositionMs
  ) {
    sampleRef.current = {
      trackId,
      positionMs: nextPositionMs,
      playing: isPlaying,
      revision: previousSample.revision + 1,
    }
    if (!isPlaying) {
      // TimelineCanvas is not drawing while paused, so install the paused state
      // directly. Resume will then be a real playing discontinuity and snap on
      // its first frame, even after a sub-250ms pause.
      const pausedClock = clockRef.current
      pausedClock.trackId = trackId
      pausedClock.positionMs = nextPositionMs
      pausedClock.playing = false
      pausedClock.appliedRevision = sampleRef.current.revision
      pausedClock.initialized = true
    }
  }

  const layoutRef = useRef<CachedLayout | null>(null)
  const lineFontSize = fontSize
  // Use a conservative shared layout model for frame and drawing. Reserving the
  // third row avoids active-promotion clipping; single-line CJK stays compact.
  // Deliberately a worst-case advance. The frame may be slightly taller, but can
  // never reserve two rows while measureText lays out a third one.
  const estimatedVisualLines = estimatedVisualRows(line, lineFontSize)
  // Frame and renderer share the same hard row cap. Even if heuristic width
  // differs from measureText, buildLayout truncates within the allocated rows
  // instead of ever drawing an unallocated third row.
  const safeVisualLines = estimatedVisualLines
  // Ascent/descent slack is proportional to the font size instead of a fixed
  // 16/22pt pair. The old constants reserved ~30pt of empty box around a 34pt
  // row, which read as an oversized gap between neighbouring lyric lines.
  const romanizationActive = showRomanization && hasSyllableRomanization(line)
  const canvasHeight = lyricRowHeight(lineFontSize, romanizationActive)
    + (safeVisualLines - 1) * lineFontSize * 1.18

  const timingKey = (targetLine: LyricLine) => targetLine.syllables
    .map((syllable) => `${syllable.text}:${syllable.startMs}-${syllable.endMs}`)
    .join("|")
  const cacheKey = (targetLine: LyricLine) =>
    `${trackId}|${targetLine.startMs}|${targetLine.durationMs || 0}|${timingKey(targetLine)}`

  const drawLyrics = (
    ctx: any,
    size: { width: number; height: number },
    playbackMs: number,
  ) => {
    const targetLine = line
    if (!targetLine) return
    ctx.font = fontSize
    ctx.textAlign = "left"
    ctx.textBaseline = "alphabetic"
    // Background harmony rows keep the same geometry but read as a quieter
    // second voice. Scaling every alpha avoids a separate drawing path.
    const intensity = dimmed ? 0.62 : 1

    const layoutKey = `${cacheKey(targetLine)}|${size.width}|${fontSize}|${safeVisualLines}`
      + `|${trailing ? "r" : "l"}|${romanizationActive ? "roman" : "plain"}`
    if (!layoutRef.current || layoutRef.current.key !== layoutKey) {
      layoutRef.current = buildLayout(
        ctx,
        targetLine,
        size.width,
        fontSize,
        safeVisualLines,
        layoutKey,
        { trailing, romanization: romanizationActive },
      )
    }
    const layout = layoutRef.current

    // Romanization sits in its own reserved band above the lyric row and never
    // animates, so it is drawn once before the timed glyph passes.
    if (layout.romanGlyphs.length > 0) {
      ctx.font = layout.romanGlyphs[0].fontSize
      for (const roman of layout.romanGlyphs) {
        const played = playbackMs >= roman.endMs
        const active = playbackMs >= roman.startMs && !played
        const alpha = (played ? 0.72 : active ? 0.86 : 0.4) * intensity
        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        drawFillText(ctx, roman.text, roman.x, roman.baseline)
      }
    }
    ctx.font = layout.fontSize

    for (const group of layout.groups) {
      const animatedKind = group.kind === "han" || group.kind === "word"
      const envelope = motionEnabled && animatedKind
        ? motionEnvelope(playbackMs, group)
        : 0
      const toneStrength = motionEnabled
        ? longToneStrength(targetLine, group, layout.glyphs)
        : 0
      const lift = envelope * (2.25 + 1.25 * toneStrength)
      const scale = 1 + envelope * (0.012 + 0.012 * toneStrength)

      ctx.save()
      if (envelope > 0) {
        ctx.translate(group.centerX, group.baseline)
        ctx.scale(scale, scale)
        ctx.translate(-group.centerX, -group.baseline - lift)
      }

      for (let glyphIndex = group.glyphStart; glyphIndex < group.glyphEnd; glyphIndex++) {
        const glyph = layout.glyphs[glyphIndex]
        if (!glyph || glyph.width <= 0 || group.kind === "space") continue
        const revealState = revealFlow(playbackMs, glyph)
        const progress = revealState.progress
        const continuity = motionEnabled && focused
          ? continuityLight(playbackMs, glyph)
          : { lead: 0, tail: 0 }
        const focus = upcomingFocus(playbackMs, glyph)
        const unplayedOpacity = (focused ? 0.24 + focus * 0.06 : 1) * intensity
        const playedOpacity = intensity
        if (progress <= 0) {
          ctx.fillStyle = `rgba(255,255,255,${unplayedOpacity})`
          drawWeightedText(ctx, glyph.text, glyph.x, glyph.baseline)
          drawContinuityGlow(ctx, glyph, continuity.lead, layout.fontSize)
          continue
        }
        if (progress >= 1) {
          ctx.fillStyle = `rgba(255,255,255,${playedOpacity})`
          drawWeightedText(ctx, glyph.text, glyph.x, glyph.baseline)
          drawContinuityGlow(ctx, glyph, continuity.tail, layout.fontSize)
          continue
        }

        // Both layers share the group transform. Creating the clip afterwards
        // keeps the reveal edge attached to a lifted/scaled glyph.
        ctx.fillStyle = `rgba(255,255,255,${unplayedOpacity})`
        drawWeightedText(ctx, glyph.text, glyph.x, glyph.baseline)
        const reveal = glyph.width * progress
        ctx.save()
        ctx.beginPath()
        ctx.rect(glyph.x, glyph.baseline - layout.fontSize * 1.2, reveal, layout.fontSize * 1.65)
        ctx.clip()
        ctx.shadowBlur = 5 + 2 * toneStrength
        ctx.shadowColor = toneStrength > 0
          ? `rgba(255,255,255,${0.32 + 0.1 * toneStrength})`
          : "rgba(255,255,255,0.32)"
        ctx.fillStyle = `rgba(255,255,255,${playedOpacity})`
        drawWeightedText(ctx, glyph.text, glyph.x, glyph.baseline)
        ctx.restore()

        const baseFeather = Math.min(12, Math.max(glyph.width * 0.35, 5))
        const feather = baseFeather * (1 + revealState.energy * 0.18)
        const edgeX = glyph.x + reveal
        ctx.save()
        ctx.beginPath()
        ctx.rect(edgeX - feather, glyph.baseline - layout.fontSize * 1.2, feather * 1.5, layout.fontSize * 1.65)
        ctx.clip()
        const gradient = ctx.createLinearGradient(edgeX - feather, 0, edgeX + feather * 0.5, 0)
        gradient.addColorStop(0, `rgba(255,255,255,${playedOpacity})`)
        gradient.addColorStop(0.62, `rgba(255,255,255,${0.68 * intensity})`)
        gradient.addColorStop(1, `rgba(255,255,255,${unplayedOpacity})`)
        ctx.fillStyle = gradient
        drawFillText(ctx, glyph.text, glyph.x, glyph.baseline)
        ctx.restore()
      }
      ctx.restore()
    }
  }

  const staticPhase = nextPositionMs < line.startMs ? "upcoming" : "complete"
  const pausedPosition = Math.round(nextPositionMs / 25)
  const renderPhase = isPlaying
    ? "live"
    : playbackActive
      ? staticPhase
      : `paused:${pausedPosition}`
  const canvasIdentity = `${trackId}:${line.startMs}:${fontSize}:${focused}:${renderPhase}`

  if (!isPlaying) {
    return (
      <Canvas
        key={canvasIdentity}
        frame={{ maxWidth: "infinity", height: canvasHeight }}
        opaque={false}
        accessibilityLabel={line.text}
        draw={(ctx, size) => drawLyrics(ctx, size, nextPositionMs)}
      />
    )
  }

  return (
    <TimelineCanvas
      key={canvasIdentity}
      frame={{ maxWidth: "infinity", height: canvasHeight }}
      opaque={false}
      paused={false}
      schedule={{ minimumInterval: 1 / 30 }}
      accessibilityLabel={line.text}
      draw={(ctx, size, frameTime) => {
        ingestLyricClockSample(clockRef.current, sampleRef.current, frameTime)
        drawLyrics(ctx, size, isPlaying
          ? estimateLyricClockMs(clockRef.current, frameTime)
          : nextPositionMs)
      }}
    />
  )
}
