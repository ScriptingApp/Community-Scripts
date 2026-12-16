import { Track, trackFromNetease } from "./models"
import { neteaseAPI } from "./netease/api"
import { player } from "./player"
import { settings } from "./settings"

export type RoamingMode = "explore" | "familiar"

/**
 * Personal FM (私人漫游) and Heart mode (心动模式).
 *
 * Both are endless personalized streams rather than fixed lists, so the queue
 * is topped up as the user approaches its end. Heart mode is seeded from a
 * liked song and its ordering is meaningful, so it is never reshuffled.
 */

/** Refill once fewer than this many songs remain after the current one. */
const REFILL_THRESHOLD = 3
/** Songs requested per refill batch. */
const BATCH_SIZE = 20
/** Ignore refill requests that arrive within this window of the last one. */
const REFILL_COOLDOWN_MS = 5000

class PersonalFMSession {
  private active = false
  private mode: RoamingMode = "explore"
  private refilling = false
  private lastRefillAt = 0
  /**
   * Bumped whenever the session starts or stops, so an in-flight refill that
   * belongs to an ended session cannot append to a queue the user has moved on
   * from.
   */
  private generation = 0
  /**
   * Queue identity this session owns. If the user starts any other playback the
   * player replaces the queue and bumps its epoch, which ends roaming — without
   * this, refills would keep injecting radio songs into an unrelated playlist.
   */
  private queueEpoch = -1

  isActive(): boolean {
    if (this.active && player.getQueueEpoch() !== this.queueEpoch) this.deactivate()
    return this.active
  }

  currentMode(): RoamingMode {
    return this.mode
  }

  /** Leave roaming mode. Playback itself is untouched. */
  deactivate(): void {
    if (!this.active) return
    this.active = false
    this.generation += 1
  }

  /**
   * Start personal FM: replace the queue with a fresh batch and begin playing.
   * Returns the number of songs queued.
   */
  async start(mode: RoamingMode = "explore"): Promise<number> {
    if (!settings.isLoggedIn()) throw new Error("请先登录后再使用私人漫游")
    const songs = await neteaseAPI.personalFM(BATCH_SIZE, mode)
    if (songs.length === 0) throw new Error("私人漫游暂时没有返回歌曲")
    const tracks = songs.map((song) => trackFromNetease(song))
    this.active = true
    this.mode = mode
    this.generation += 1
    this.lastRefillAt = Date.now()
    // Radio streams carry no playlist attribution.
    await player.playTracks(tracks, 0)
    this.queueEpoch = player.getQueueEpoch()
    return tracks.length
  }

  /**
   * Start heart mode from a liked song. Requires the user's own "我喜欢的音乐"
   * playlist and at least one favorite to seed from.
   */
  async startHeartMode(playlistId: number, seedSongId: number): Promise<number> {
    if (!settings.isLoggedIn()) throw new Error("请先登录后再使用心动模式")
    const songs = await neteaseAPI.heartModeSongs(playlistId, seedSongId)
    if (songs.length === 0) throw new Error("心动模式暂时没有返回歌曲")
    const tracks = songs.map((song) => trackFromNetease(song))
    // Heart mode is a finite recommended mix tied to a playlist, not an endless
    // radio, so roaming refill must not kick in on top of it.
    this.deactivate()
    await player.playTracks(tracks, 0, playlistId)
    return tracks.length
  }

  /**
   * Append another batch when the queue is running low. Safe to call often —
   * it self-throttles and ignores overlapping calls.
   */
  async refillIfNeeded(): Promise<void> {
    if (!this.isActive() || this.refilling) return
    const queue = player.getQueue()
    const remaining = queue.length - 1 - player.getCurrentIndex()
    if (remaining > REFILL_THRESHOLD) return
    if (Date.now() - this.lastRefillAt < REFILL_COOLDOWN_MS) return

    const generation = this.generation
    this.refilling = true
    // Advance the throttle baseline on the attempt, not on success — otherwise
    // a persistently failing endpoint would be retried on every single tick.
    this.lastRefillAt = Date.now()
    try {
      const songs = await neteaseAPI.personalFM(BATCH_SIZE, this.mode)
      if (!this.isActive() || generation !== this.generation) return
      const existing = new Set(player.getQueue().map((track) => track.id))
      const fresh = songs
        .map((song) => trackFromNetease(song))
        .filter((track) => !existing.has(track.id))
      if (fresh.length === 0) return
      player.appendToQueue(fresh)
      this.queueEpoch = player.getQueueEpoch()
    } catch {
      // Refill is opportunistic; the user keeps listening to what is queued.
    } finally {
      this.refilling = false
    }
  }
}

export const personalFM = new PersonalFMSession()

// Top up the radio queue as playback advances through it.
player.setTrackAdvanceHook(() => {
  void personalFM.refillIfNeeded()
})
