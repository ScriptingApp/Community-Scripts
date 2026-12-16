export type LyricClockSample = {
  trackId: string
  positionMs: number
  playing: boolean
  revision: number
}

export type LyricRenderClock = {
  trackId: string
  positionMs: number
  frameTime: number
  playing: boolean
  appliedRevision: number
  initialized: boolean
}

export function createLyricRenderClock(): LyricRenderClock {
  return {
    trackId: "",
    positionMs: 0,
    frameTime: 0,
    playing: false,
    appliedRevision: -1,
    initialized: false,
  }
}

function finitePosition(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

export function estimateLyricClockMs(clock: LyricRenderClock, frameTime: number): number {
  if (!clock.initialized || !clock.playing) return finitePosition(clock.positionMs)
  return finitePosition(clock.positionMs + Math.max(0, frameTime - clock.frameTime) * 1000)
}

/**
 * Installs a low-frequency authoritative player sample into the per-frame clock.
 * Track changes, pause/resume and large seek errors snap immediately. Ordinary
 * sampling jitter is corrected fractionally so the highlight never shudders.
 */
export function ingestLyricClockSample(
  clock: LyricRenderClock,
  sample: LyricClockSample,
  frameTime: number,
): void {
  if (sample.revision === clock.appliedRevision) return
  const incoming = finitePosition(sample.positionMs)
  const discontinuity =
    !clock.initialized ||
    sample.trackId !== clock.trackId ||
    sample.playing !== clock.playing

  const predicted = estimateLyricClockMs(clock, frameTime)
  const error = incoming - predicted
  const mustSnap = discontinuity || Math.abs(error) >= 250
  const corrected = mustSnap ? incoming : predicted + error * 0.35

  clock.trackId = sample.trackId
  clock.positionMs = finitePosition(corrected)
  clock.frameTime = frameTime
  clock.playing = sample.playing
  clock.appliedRevision = sample.revision
  clock.initialized = true
}
