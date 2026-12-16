import { LiveActivity } from "scripting"
import { LyricsActivityState, LyricsLiveActivity } from "../live_activity"
import { fileManager } from "./file_manager"
import { Track } from "./models"
import { currentLyricIndex } from "./netease/lyrics"
import { LyricLine } from "./netease/types"
import { player } from "./player"
import { settings } from "./settings"

/**
 * Drives the Lock Screen / Dynamic Island lyrics Live Activity.
 *
 * ActivityKit rate-limits content updates, so this pushes an update only when
 * the *displayed* content actually changes — i.e. when the active lyric line
 * flips — rather than on every progress tick. A song whose lines are seconds
 * apart therefore costs a handful of updates, not hundreds.
 */

/** Floor between two pushes, protecting against pathologically dense lyrics. */
const MIN_UPDATE_INTERVAL_MS = 900
/**
 * ActivityKit refuses to start an activity unless the app is in the foreground.
 * Retry at this interval rather than on every tick.
 */
const START_RETRY_INTERVAL_MS = 4000
/** Must match the name passed to LiveActivity.register in live_activity.tsx. */
const ACTIVITY_NAME = "MeloXLyrics"
/** Final content for an activity being torn down. */
const BLANK_STATE: LyricsActivityState = {
  title: "",
  artist: "",
  line: "",
  nextLine: "",
  translation: "",
  coverPath: "",
  playing: false,
}

function lineText(line: LyricLine | undefined): string {
  return line?.text?.trim() ?? ""
}

class LyricsActivityController {
  private activity: LiveActivity<LyricsActivityState> | null = null
  private starting = false
  /** Guards the adopt path, which awaits and can overlap with itself. */
  private adopting = false
  /** Content signature of the last pushed state, to suppress no-op updates. */
  private lastSignature = ""
  private lastUpdateAt = 0
  /** Throttles retries while the app is backgrounded and starts always fail. */
  private lastStartAttemptAt = 0
  private coverPathByTrack = new Map<string, string>()

  private enabled(): boolean {
    return settings.getLockScreenLyricsEnabled()
  }

  /**
   * Resolve artwork into the App Group. Live Activities cannot read the iCloud
   * documents directory, so an iCloud-only path would render as a blank tile.
   */
  private async coverPath(track: Track): Promise<string> {
    const cached = this.coverPathByTrack.get(track.id)
    if (cached != null) return cached
    let path = ""
    try {
      path = (await fileManager.ensureWidgetCover(track.id, track.coverUrl)) || ""
    } catch {
      path = ""
    }
    // Cache negatives too — a missing cover should not be re-resolved on every
    // line change.
    this.coverPathByTrack.set(track.id, path)
    if (this.coverPathByTrack.size > 24) {
      const oldest = this.coverPathByTrack.keys().next().value
      if (oldest != null) this.coverPathByTrack.delete(oldest)
    }
    return path
  }

  private buildState(
    track: Track,
    lyrics: LyricLine[],
    positionSeconds: number,
    playing: boolean,
    coverPath: string,
  ): LyricsActivityState {
    const index = currentLyricIndex(lyrics, positionSeconds)
    const current = index >= 0 ? lyrics[index] : undefined
    const upcoming = index >= 0
      ? lyrics.slice(index + 1).find((line) => line.kind === "lyric" && !line.isBackground)
      : lyrics.find((line) => line.kind === "lyric" && !line.isBackground)
    return {
      title: track.title || "未知曲目",
      artist: track.artist || "",
      line: lineText(current) || (lyrics.length === 0 ? "暂无歌词" : "♪"),
      nextLine: lineText(upcoming),
      translation: current?.translation?.trim() ?? "",
      coverPath,
      playing,
    }
  }

  /**
   * Report the current playback position. Cheap to call on every tick: it
   * pushes only when the rendered content would differ.
   */
  async sync(
    track: Track | null,
    lyrics: LyricLine[],
    positionSeconds: number,
    playing: boolean,
  ): Promise<void> {
    if (!this.enabled()) {
      if (this.activity) await this.stop()
      return
    }
    if (!track) {
      await this.stop()
      return
    }

    const coverPath = await this.coverPath(track)
    const state = this.buildState(track, lyrics, positionSeconds, playing, coverPath)

    // Starting is only permitted while the app is in the foreground (ActivityKit
    // raises "Target is not foreground" otherwise), so a start attempt must never
    // be gated behind the update throttle — the one chance to start is usually
    // the very first sync, before the user locks the screen.
    const signature = this.signatureOf(track, state)
    if (!this.activity) {
      // Adopting an existing card works from the background and must not be
      // gated behind the foreground start retry interval — otherwise a card left
      // over from a previous runtime would sit frozen on the Lock Screen.
      if (!this.adopting) {
        this.adopting = true
        try {
          if (await this.adoptOrClearExisting(state)) return
        } finally {
          this.adopting = false
        }
      }
      await this.startActivity(state, signature)
      return
    }

    if (signature === this.lastSignature) return
    // Throttle only content-bearing updates; the signature check above already
    // absorbed the common no-op case.
    const now = Date.now()
    if (now - this.lastUpdateAt < MIN_UPDATE_INTERVAL_MS) return

    try {
      await this.activity.update(state)
    } catch {
      // A failed update usually means the activity is gone; drop it so a later
      // foreground sync can start a fresh one.
      this.activity = null
      this.lastSignature = ""
      return
    }

    this.lastSignature = signature
    this.lastUpdateAt = now
  }

  private signatureOf(track: Track, state: LyricsActivityState): string {
    return `${track.id}|${state.line}|${state.translation}|${state.nextLine}|${state.playing}`
  }

  /**
   * Reattach to an activity that is already on screen instead of starting a
   * duplicate. Live Activities survive script termination, so after an app
   * restart (or a start by the other runtime) one may exist with no in-memory
   * handle. Reattaching also works while backgrounded, unlike starting.
   *
   * Returns true when an existing activity is now owned by this controller.
   */
  private async adoptOrClearExisting(state: LyricsActivityState): Promise<boolean> {
    let ids: string[]
    try {
      ids = await LiveActivity.getAllActivitiesIds()
    } catch {
      return false
    }
    if (ids.length === 0) return false

    // Keep at most one card: adopt the first, end the rest.
    let adopted: LiveActivity<LyricsActivityState> | null = null
    for (const id of ids) {
      let instance: LiveActivity<LyricsActivityState> | null = null
      try {
        instance = await LiveActivity.from<LyricsActivityState>(id, ACTIVITY_NAME)
      } catch {
        instance = null
      }
      if (!instance) continue
      if (!adopted) {
        adopted = instance
        continue
      }
      try {
        await instance.end(BLANK_STATE, { dismissTimeInterval: 0 })
      } catch {
        // best-effort
      }
    }
    if (!adopted) return false

    this.activity = adopted
    this.lastSignature = ""
    this.lastUpdateAt = 0
    adopted.addUpdateListener((activityState) => {
      if (activityState === "dismissed" || activityState === "ended") {
        this.activity = null
        this.lastSignature = ""
      }
    })
    // Bring the adopted card up to date immediately; its content is stale.
    try {
      await adopted.update(state)
      this.lastUpdateAt = Date.now()
    } catch {
      // If it cannot be updated it is effectively dead; drop it so a later
      // foreground attempt can start a fresh one.
      this.activity = null
      return false
    }
    return true
  }

  /**
   * Try to start the activity. Fails harmlessly when the app is backgrounded;
   * the next sync that happens to run in the foreground will retry.
   */
  private async startActivity(state: LyricsActivityState, signature: string): Promise<void> {
    if (this.starting) return
    // Do not hammer ActivityKit with a start on every 500ms tick while the app
    // sits in the background and every attempt is guaranteed to fail.
    const now = Date.now()
    if (now - this.lastStartAttemptAt < START_RETRY_INTERVAL_MS) return
    this.lastStartAttemptAt = now

    this.starting = true
    try {
      if (!(await LiveActivity.areActivitiesEnabled())) return
      const instance = LyricsLiveActivity()
      const started = await instance.start(state)
      if (!started) return
      this.activity = instance
      // Must be the same signature format sync() compares against, otherwise the
      // very next tick would push a redundant update.
      this.lastSignature = signature
      this.lastUpdateAt = Date.now()
      instance.addUpdateListener((activityState) => {
        // A user-dismissed activity must not be silently updated forever.
        if (activityState === "dismissed" || activityState === "ended") {
          this.activity = null
          this.lastSignature = ""
        }
      })
    } catch {
      // Most commonly "Target is not foreground" — expected while locked.
      this.activity = null
    } finally {
      this.starting = false
    }
  }

  /**
   * Start the activity right now if playback is live. Call this from a
   * foreground context (e.g. the settings toggle), where ActivityKit actually
   * permits starting one.
   */
  async startIfPlaying(
    track: Track | null,
    lyrics: LyricLine[],
    positionSeconds: number,
    playing: boolean,
  ): Promise<void> {
    // Requires actual playback: a restored-but-idle session still exposes a
    // current track, and launching the app must not put a stale, silent track
    // on the Lock Screen.
    if (!this.enabled() || !track || !playing || this.activity) return
    this.lastStartAttemptAt = 0
    const coverPath = await this.coverPath(track)
    const state = this.buildState(track, lyrics, positionSeconds, playing, coverPath)
    // Never add a second card: adopt one that is already on screen first.
    if (!this.adopting) {
      this.adopting = true
      try {
        if (await this.adoptOrClearExisting(state)) return
      } finally {
        this.adopting = false
      }
    }
    await this.startActivity(state, this.signatureOf(track, state))
  }

  /** End the activity (playback stopped, or the feature was turned off). */
  async stop(): Promise<void> {
    const instance = this.activity
    this.activity = null
    this.lastSignature = ""
    // Allow an immediate restart; the stop was deliberate, not a failed attempt.
    this.lastStartAttemptAt = 0
    this.coverPathByTrack.clear()
    if (instance) {
      try {
        await instance.end(BLANK_STATE, { dismissTimeInterval: 0 })
      } catch {
        // best-effort
      }
    }
    // Also clear cards this runtime has no handle to — e.g. started before an
    // app restart, or by the other runtime. Leaving one behind is what produced
    // duplicate frozen lyrics on the Lock Screen.
    try {
      const ids = await LiveActivity.getAllActivitiesIds()
      if (ids.length > 0) {
        await LiveActivity.endAllActivities({ dismissTimeInterval: 0 })
      }
    } catch {
      // best-effort
    }
  }
}

export const lyricsActivity = new LyricsActivityController()

/**
 * Attach to the player. Called from app bootstrap rather than at import time so
 * short-lived runtimes (widget intents) never start a Live Activity.
 */
export function installLyricsActivity(): void {
  player.setProgressObserver((track, lyrics, position, playing) => {
    void lyricsActivity.sync(track, lyrics, position, playing)
  })
}

/**
 * Attempt a start from a known-foreground moment (app launch / returning to the
 * app while music plays). ActivityKit rejects starts from the background, so
 * these explicit hooks are what actually get the activity on screen.
 */
export function startLyricsActivityIfPlaying(): void {
  // Only the runtime that owns the audio may drive the activity. Home tab and
  // the script page are separate runtimes with separate memory; without this,
  // each would start its own activity and only the owner would ever update it,
  // leaving duplicate cards frozen on different lines.
  if (!player.holdsPlaybackLease()) return
  void lyricsActivity.startIfPlaying(
    player.getCurrentMusic(),
    player.getLyrics(),
    player.getCurrentTime(),
    player.getState() === "playing",
  )
}
