import { LyricLine, LyricSyllable } from "./types"

const LRC_TIMESTAMP = /\[(\d+):(\d+(?:[\.:]\d+)?)\]/g
const YRC_LINE = /^\[(\d+),(\d+)\](.*)$/
const YRC_MARKER = /\((\d+),(\d+),([^)]*)\)/g
const ANNOTATION_TOLERANCE_MS = 750
const TEXT_MATCH_WINDOW_MS = 5000

function lrcTimestampMs(minutes: string, rawSeconds: string): number | null {
  const min = Number(minutes)
  const sec = Number(rawSeconds.replace(":", "."))
  if (!Number.isFinite(min) || !Number.isFinite(sec) || min < 0 || sec < 0 || sec >= 60) {
    return null
  }
  return Math.round((min * 60 + sec) * 1000)
}

function estimatedLastLineDurationMs(text: string): number {
  const units = estimatedTimingUnits(text)
  const weightedLength = units.reduce((sum, unit) => sum + unit.weight, 0)
  return Math.min(Math.max(Math.round(weightedLength * 360), 2000), 8000)
}

function lyricLine(startMs: number, text: string, options?: {
  durationMs?: number
  syllables?: LyricSyllable[]
  kind?: "lyric" | "credit"
}): LyricLine {
  return {
    time: startMs / 1000,
    startMs,
    durationMs: options?.durationMs,
    text,
    syllables: options?.syllables || [],
    kind: options?.kind || "lyric",
  }
}

function inferDurations(lines: LyricLine[]): LyricLine[] {
  return lines.map((line, index) => {
    if (line.durationMs != null) return line
    const next = lines[index + 1]
    const durationMs = next && next.startMs > line.startMs
      ? next.startMs - line.startMs
      : estimatedLastLineDurationMs(line.text)
    return { ...line, durationMs }
  })
}

export function parseLRC(lrc: string): LyricLine[] {
  const lines: LyricLine[] = []
  for (const raw of lrc.split(/\r?\n/)) {
    const matches = Array.from(raw.matchAll(LRC_TIMESTAMP))
    if (matches.length === 0) continue
    const last = matches[matches.length - 1]
    const text = raw.slice((last.index || 0) + last[0].length).trim()
    if (!text) continue
    for (const match of matches) {
      const startMs = lrcTimestampMs(match[1], match[2])
      if (startMs == null) continue
      lines.push(lyricLine(startMs, text))
    }
  }
  lines.sort((a, b) => a.startMs - b.startMs)
  return inferDurations(lines)
}

function parseCredits(raw: string): LyricLine | null {
  const trimmed = raw.trim()
  if (!trimmed.startsWith("{")) return null
  try {
    const value = JSON.parse(trimmed) as { t?: unknown; c?: unknown }
    if (!Array.isArray(value.c)) return null
    const parts = value.c
      .map((item) => (item && typeof item === "object" ? (item as { tx?: unknown }).tx : null))
      .filter((text): text is string => typeof text === "string")
    const text = parts.join("").trim()
    if (!text) return null
    const startMs = typeof value.t === "number" && Number.isFinite(value.t)
      ? Math.max(0, Math.round(value.t))
      : 0
    return lyricLine(startMs, text, { kind: "credit" })
  } catch {
    return null
  }
}

function parseSyllables(body: string, lineStartMs: number, lineDurationMs: number): LyricSyllable[] {
  const matches = Array.from(body.matchAll(YRC_MARKER))
  if (matches.length === 0) return []

  const rawItems = matches.map((match, index) => {
    const textStart = (match.index || 0) + match[0].length
    const textEnd = index + 1 < matches.length ? matches[index + 1].index || body.length : body.length
    return {
      rawStartMs: Number(match[1]),
      durationMs: Number(match[2]),
      metadata: match[3],
      text: body.slice(textStart, textEnd),
    }
  }).filter((item) =>
    Number.isFinite(item.rawStartMs) && item.rawStartMs >= 0 &&
    Number.isFinite(item.durationMs) && item.durationMs >= 0 && item.text.length > 0,
  )
  if (rawItems.length === 0) return []

  // Official YRC uses absolute song milliseconds. Some compatible producers use
  // offsets within the line; normalize that variant once without losing rawStartMs.
  const looksRelative = lineStartMs > 0 && rawItems.every((item) =>
    item.rawStartMs < lineStartMs && item.rawStartMs + item.durationMs <= lineDurationMs + 50,
  )

  return rawItems.map((item) => {
    const startMs = Math.max(0, Math.round(item.rawStartMs + (looksRelative ? lineStartMs : 0)))
    return {
      text: item.text,
      startMs,
      endMs: startMs + Math.max(0, Math.round(item.durationMs)),
      metadata: item.metadata,
      rawStartMs: item.rawStartMs,
    }
  })
}

export function parseYRC(yrc: string): LyricLine[] {
  const lines: LyricLine[] = []
  for (const rawValue of yrc.split(/\r?\n/)) {
    const raw = rawValue.trim()
    if (!raw) continue
    const standaloneCredits = parseCredits(raw)
    if (standaloneCredits) {
      lines.push(standaloneCredits)
      continue
    }
    const match = raw.match(YRC_LINE)
    if (!match) continue
    const startMs = Number(match[1])
    const durationMs = Number(match[2])
    if (!Number.isFinite(startMs) || !Number.isFinite(durationMs)) continue
    const body = match[3]
    const embeddedCredits = parseCredits(body)
    if (embeddedCredits) {
      lines.push({ ...embeddedCredits, startMs, time: startMs / 1000, durationMs })
      continue
    }
    const syllables = parseSyllables(body, startMs, durationMs)
    const text = syllables.length > 0
      ? syllables.map((syllable) => syllable.text).join("")
      : body.trim()
    if (!text) continue
    lines.push({
      ...lyricLine(Math.max(0, Math.round(startMs)), text, {
        durationMs: Math.max(0, Math.round(durationMs)),
        syllables,
      }),
      timingSource: syllables.length > 0 ? "official" : undefined,
    })
  }
  lines.sort((a, b) => a.startMs - b.startMs)
  return lines
}

function normalizedLyricText(text: string): string {
  return text.normalize("NFKD").toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "")
}

function attachSecondary(primary: LyricLine[], secondary: LyricLine[]): LyricLine[] {
  const usableSecondary = secondary.filter((line) => line.kind === "lyric")
  if (primary.length === 0 || usableSecondary.length === 0) return primary
  const used = new Set<number>()
  return primary.map((line, primaryIndex) => {
    if (line.kind === "credit") return line
    let bestIndex = -1
    let bestDistance = Infinity
    for (let index = 0; index < usableSecondary.length; index++) {
      if (used.has(index)) continue
      const distance = Math.abs(usableSecondary[index].startMs - line.startMs)
      if (distance <= ANNOTATION_TOLERANCE_MS && distance < bestDistance) {
        bestDistance = distance
        bestIndex = index
      }
    }
    if (bestIndex < 0 && usableSecondary.length === primary.length) {
      const positional = primaryIndex
      if (!used.has(positional)) bestIndex = positional
    }
    if (bestIndex < 0) return line
    used.add(bestIndex)
    const translation = usableSecondary[bestIndex].translation || usableSecondary[bestIndex].text
    return translation.trim() && normalizedLyricText(translation) !== normalizedLyricText(line.text)
      ? { ...line, translation }
      : line
  })
}

function transferSecondaryByOriginal(
  yrcLines: LyricLine[],
  lrcLines: LyricLine[],
  annotatedLrcLines: LyricLine[],
): LyricLine[] {
  if (lrcLines.length === 0 || annotatedLrcLines.length !== lrcLines.length) return yrcLines
  const used = new Set<number>()
  return yrcLines.map((line) => {
    const normalized = normalizedLyricText(line.text)
    let best = -1
    let bestDistance = Infinity
    for (let index = 0; index < lrcLines.length; index++) {
      if (used.has(index) || !annotatedLrcLines[index].translation) continue
      const distance = Math.abs(lrcLines[index].startMs - line.startMs)
      const textMatches = normalized && normalizedLyricText(lrcLines[index].text) === normalized
      if ((textMatches && distance <= TEXT_MATCH_WINDOW_MS) || distance <= ANNOTATION_TOLERANCE_MS) {
        if (distance < bestDistance) {
          best = index
          bestDistance = distance
        }
      }
    }
    if (best < 0 || line.translation) return line
    used.add(best)
    return { ...line, translation: annotatedLrcLines[best].translation }
  })
}

type EstimatedTimingUnitKind = "han" | "word" | "space" | "punctuation" | "other"

type EstimatedTimingUnit = {
  text: string
  kind: EstimatedTimingUnitKind
  weight: number
}

function lyricGraphemes(text: string): string[] {
  const Segmenter = (Intl as any).Segmenter
  if (typeof Segmenter === "function") {
    const segmenter = new Segmenter(undefined, { granularity: "grapheme" })
    return Array.from(segmenter.segment(text), (entry: any) => String(entry.segment))
  }
  return Array.from(text)
}

function isKeycapCluster(cluster: string): boolean {
  return /\u20E3/u.test(cluster)
}

function isWordCore(cluster: string): boolean {
  return !isKeycapCluster(cluster) && /^[\p{Script=Latin}\p{N}\p{M}]+$/u.test(cluster)
}

function isWordApostrophe(cluster: string): boolean {
  return cluster === "'" || cluster === "’"
}

function isPunctuationOrSymbolCluster(cluster: string): boolean {
  // Variation selectors, combining marks and ZWJ may decorate punctuation or
  // emoji-style symbols; they must not turn the cluster into a singable unit.
  return /^[\p{P}\p{S}\p{M}\p{Cf}]+$/u.test(cluster)
}

function estimatedTimingUnits(text: string): EstimatedTimingUnit[] {
  const clusters = lyricGraphemes(text)
  const units: EstimatedTimingUnit[] = []
  let index = 0
  while (index < clusters.length) {
    const cluster = clusters[index]
    if (/^\s+$/u.test(cluster)) {
      let end = index + 1
      while (end < clusters.length && /^\s+$/u.test(clusters[end])) end += 1
      units.push({ text: clusters.slice(index, end).join(""), kind: "space", weight: 0.04 })
      index = end
      continue
    }
    if (/^\p{Script=Han}$/u.test(cluster)) {
      units.push({ text: cluster, kind: "han", weight: 1 })
      index += 1
      continue
    }
    if (isKeycapCluster(cluster)) {
      units.push({ text: cluster, kind: "punctuation", weight: 0.08 })
      index += 1
      continue
    }
    const startsApostrophizedWord = isWordApostrophe(cluster)
      && index + 1 < clusters.length
      && isWordCore(clusters[index + 1])
    if (isWordCore(cluster) || startsApostrophizedWord) {
      let end = index + 1
      while (end < clusters.length) {
        if (isWordCore(clusters[end])) {
          end += 1
          continue
        }
        if (isWordApostrophe(clusters[end])) {
          const followedByWord = end + 1 < clusters.length && isWordCore(clusters[end + 1])
          const trailingWordApostrophe = end > index && isWordCore(clusters[end - 1]) && !followedByWord
          if (followedByWord || trailingWordApostrophe) {
            end += 1
            continue
          }
        }
        break
      }
      const word = clusters.slice(index, end).join("")
      const wordClusters = lyricGraphemes(word)
      const visibleLength = wordClusters.filter(isWordCore).length
      const vowelCount = wordClusters.filter((part) => /[AEIOUYaeiouy]/u.test(part)).length
      // Sub-linear spelling length plus a small vowel signal approximates
      // pronounceable duration without letting long orthography dominate.
      units.push({
        text: word,
        kind: "word",
        weight: 0.68
          + Math.sqrt(Math.max(visibleLength, 1)) * 0.48
          + Math.sqrt(vowelCount) * 0.12,
      })
      index = end
      continue
    }
    if (isPunctuationOrSymbolCluster(cluster)) {
      units.push({ text: cluster, kind: "punctuation", weight: 0.08 })
    } else {
      units.push({ text: cluster, kind: "other", weight: 0.9 })
    }
    index += 1
  }
  return units
}

function applyEstimatedEndingCompensation(
  units: EstimatedTimingUnit[],
  durationMs: number,
): EstimatedTimingUnit[] {
  let lastSingable = -1
  for (let index = units.length - 1; index >= 0; index--) {
    const kind = units[index].kind
    if (kind === "han" || kind === "word" || kind === "other") {
      lastSingable = index
      break
    }
  }
  if (lastSingable < 0 || durationMs < 1400 || units.length < 2) return units
  const singableCount = units.filter((unit) => unit.kind === "han" || unit.kind === "word" || unit.kind === "other").length
  const compensation = singableCount <= 2 ? 1.1 : durationMs >= 3200 ? 1.18 : 1.12
  return units.map((unit, index) => index === lastSingable
    ? { ...unit, weight: unit.weight * compensation }
    : unit)
}

function minimumEstimatedDuration(unit: EstimatedTimingUnit): number {
  if (unit.kind === "space") return 4
  if (unit.kind === "punctuation") return 8
  return 24
}

function validEstimatedSyllables(line: LyricLine, syllables: LyricSyllable[]): boolean {
  if (syllables.length === 0 || line.durationMs == null) return false
  const lineEnd = line.startMs + line.durationMs
  if (syllables.map((syllable) => syllable.text).join("") !== line.text) return false
  if (syllables[0].startMs !== line.startMs || syllables[syllables.length - 1].endMs !== lineEnd) return false
  return syllables.every((syllable, index) =>
    Number.isFinite(syllable.startMs)
    && Number.isFinite(syllable.endMs)
    && syllable.endMs > syllable.startMs
    && syllable.startMs >= line.startMs
    && syllable.endMs <= lineEnd
    && (index === 0 || syllable.startMs === syllables[index - 1].endMs),
  )
}

function allocateEstimatedSyllables(line: LyricLine): LyricSyllable[] {
  const durationMs = line.durationMs
  if (
    durationMs == null
    || !Number.isFinite(durationMs)
    || !Number.isFinite(line.startMs)
    || durationMs < 200
    || durationMs > Number.MAX_SAFE_INTEGER - line.startMs
  ) return []
  const rawUnits = estimatedTimingUnits(line.text)
  if (rawUnits.length === 0 || rawUnits.map((unit) => unit.text).join("") !== line.text) return []
  const minimumDurations = rawUnits.map(minimumEstimatedDuration)
  const minimumBudget = minimumDurations.reduce((sum, value) => sum + value, 0)
  if (durationMs < minimumBudget) return []
  const units = applyEstimatedEndingCompensation(rawUnits, durationMs)
  const totalWeight = units.reduce((sum, unit) => sum + unit.weight, 0)
  if (!Number.isFinite(totalWeight) || totalWeight <= 0) return []

  const lineEnd = line.startMs + durationMs
  const distributableDuration = durationMs - minimumBudget
  let cumulativeExact = 0
  let cursor = line.startMs
  const syllables = units.map((unit, index) => {
    const startMs = cursor
    cumulativeExact += minimumDurations[index] + distributableDuration * unit.weight / totalWeight
    const idealEnd = line.startMs + cumulativeExact
    const endMs = index === units.length - 1
      ? lineEnd
      : Math.max(startMs + minimumDurations[index], Math.round(idealEnd))
    cursor = Math.min(endMs, lineEnd)
    return {
      text: unit.text,
      startMs,
      endMs: cursor,
    }
  })
  return validEstimatedSyllables(line, syllables) ? syllables : []
}

function addEstimatedSyllables(lines: LyricLine[]): LyricLine[] {
  return lines.map((line) => {
    if (
      line.kind !== "lyric"
      || line.syllables.length > 0
      || line.timingSource === "official"
      || line.durationMs == null
      || !Number.isFinite(line.durationMs)
      || line.durationMs < 200
    ) {
      return line
    }
    const syllables = allocateEstimatedSyllables(line)
    if (syllables.length === 0) return line
    return { ...line, syllables, timingSource: "estimated" as const }
  })
}

export function parseLyrics(payload: {
  yrc?: string
  lrc?: string
  translatedYrc?: string
  translatedLrc?: string
}): LyricLine[] {
  const yrcLines = parseYRC(payload.yrc || "")
  const lrcLines = parseLRC(payload.lrc || "")
  if (yrcLines.length === 0) {
    return addEstimatedSyllables(attachSecondary(lrcLines, parseLRC(payload.translatedLrc || "")))
  }

  const directSecondary = parseYRC(payload.translatedYrc || "")
  let result = attachSecondary(yrcLines, directSecondary)
  const translatedLrc = parseLRC(payload.translatedLrc || "")
  if (translatedLrc.length > 0) {
    const annotatedLrc = attachSecondary(lrcLines, translatedLrc)
    result = transferSecondaryByOriginal(result, lrcLines, annotatedLrc)
  }
  return addEstimatedSyllables(result)
}

/**
 * Adopt an AMLL TTML document as the authoritative timeline while keeping the
 * official translations, which AMLL frequently omits. Translations are matched
 * by nearest start time within a tolerance window rather than by index, because
 * AMLL adds background lines the official source does not have.
 */
export function mergeAmllWithOfficial(
  amllLines: LyricLine[],
  officialLines: LyricLine[],
): LyricLine[] {
  const translated = officialLines.filter(
    (line) => line.kind === "lyric" && !!line.translation?.trim(),
  )
  if (translated.length === 0) return amllLines

  const TOLERANCE_MS = 1500
  return amllLines.map((line) => {
    if (line.translation?.trim() || line.isBackground) return line
    let best: LyricLine | undefined
    let bestDistance = Infinity
    for (const candidate of translated) {
      const distance = Math.abs(candidate.startMs - line.startMs)
      if (distance < bestDistance) {
        bestDistance = distance
        best = candidate
      }
    }
    if (!best || bestDistance > TOLERANCE_MS) return line
    return { ...line, translation: best.translation }
  })
}

export function currentLyricIndex(lines: LyricLine[], time: number): number {
  if (lines.length === 0) return -1
  const timeMs = Math.max(0, Math.round(time * 1000)) + 50
  let candidate = -1
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    // Background harmony rows overlap their host in time. Letting one win the
    // active slot would steal focus from the line actually being sung.
    if (line.kind === "credit" || line.isBackground) continue
    if (line.startMs > timeMs) break
    candidate = i
  }
  if (candidate < 0) return -1
  const line = lines[candidate]
  const explicitEnd = line.durationMs != null ? line.startMs + line.durationMs : Infinity
  const next = lines
    .slice(candidate + 1)
    .find((item) => item.kind === "lyric" && !item.isBackground)
  const activeEnd = Math.min(explicitEnd, next?.startMs ?? Infinity)
  return timeMs <= activeEnd + 50 ? candidate : -1
}

export function nextLyricIndex(lines: LyricLine[], time: number): number {
  const timeMs = Math.max(0, Math.round(time * 1000)) + 50
  return lines.findIndex(
    (line) => line.kind === "lyric" && !line.isBackground && line.startMs > timeMs,
  )
}
