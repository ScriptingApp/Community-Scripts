import { authStore } from "./auth_store"
import { neteaseAPI } from "./netease/api"

/**
 * Playback history reporting.
 *
 * NetEase derives the account's recent-play list and part of its recommendation
 * signal from these log entries, so a client that plays without reporting stays
 * invisible to the server. Two events per song:
 *
 *  - `startplay` once, when the song actually begins producing audio
 *  - `play` with a duration, when leaving the song
 *
 * Everything here is best-effort: a failed report must never surface to the
 * user or interfere with playback.
 */

type PendingTrack = {
  songId: number
  sourceId: number
  /** Auth token captured when the song started, to detect account switches. */
  authToken: string
  startedAt: number
  reportedStart: boolean
}

class ScrobbleRecorder {
  private current: PendingTrack | null = null
  /** Serializes submissions so log entries reach the server in play order. */
  private queue: Promise<void> = Promise.resolve()

  /**
   * Enqueue a submission. The auth token is re-checked immediately before the
   * request: a report captured under a previous account must be dropped rather
   * than attributed to whoever is logged in now.
   */
  private enqueue(authToken: string, submit: () => Promise<void>): void {
    this.queue = this.queue
      .then(async () => {
        const snapshot = await authStore.snapshot()
        if (!snapshot.cookie || snapshot.token !== authToken) return
        await submit()
      })
      .catch(() => {
        // Reporting is advisory; never let a failure break the chain.
      })
  }

  /**
   * Called when a new song becomes current. Any still-open song is closed out
   * first so a skip is not silently dropped.
   */
  async beginTrack(songId: number, sourceId = 0, playedSeconds = 0): Promise<void> {
    if (this.current && this.current.songId === songId) return
    this.finishTrack(playedSeconds)
    if (!Number.isFinite(songId) || songId <= 0) {
      this.current = null
      return
    }
    const snapshot = await authStore.snapshot()
    if (!snapshot.cookie) {
      this.current = null
      return
    }
    this.current = {
      songId,
      sourceId: Number.isFinite(sourceId) ? sourceId : 0,
      authToken: snapshot.token,
      startedAt: Date.now(),
      reportedStart: false,
    }
  }

  /**
   * Called once the song is genuinely producing audio. Reporting a start on
   * mere track selection would inflate the recent-play list with songs the user
   * skipped past before they ever loaded.
   */
  markPlaying(songId: number): void {
    const track = this.current
    if (!track || track.songId !== songId || track.reportedStart) return
    track.reportedStart = true
    track.startedAt = Date.now()
    this.enqueue(track.authToken, () => neteaseAPI.reportPlayStart(track.songId, track.sourceId))
  }

  /**
   * Called when leaving the current song. `playedSeconds` is the real listened
   * position; pass the full duration for a natural finish.
   *
   * A song that never reached `markPlaying` is not reported at all — without a
   * matching `startplay` the server has nothing to attach the duration to.
   */
  finishTrack(playedSeconds: number): void {
    const track = this.current
    this.current = null
    if (!track || !track.reportedStart) return
    const seconds = Number.isFinite(playedSeconds) && playedSeconds > 0
      ? Math.round(playedSeconds)
      : 0
    // A sub-second play is a skip through the queue, not a listen.
    if (seconds < 1) return
    this.enqueue(track.authToken, () =>
      neteaseAPI.reportPlayEnd(track.songId, seconds, track.sourceId))
  }

  /** Drop any open song without reporting (used when playback is torn down). */
  discard(): void {
    this.current = null
  }

  /** Song id currently being tracked, or null. Exposed for tests/diagnostics. */
  activeSongId(): number | null {
    return this.current?.songId ?? null
  }
}

export const scrobble = new ScrobbleRecorder()
