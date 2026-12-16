import { Script, Widget } from "scripting"
import { authStore } from "./auth_store"
import { database } from "./database"
import { fileManager } from "./file_manager"
import { isVipTrack, Track } from "./models"
import { fetchAmllLyrics } from "./netease/amll"
import { neteaseAPI } from "./netease/api"
import { mergeAmllWithOfficial } from "./netease/lyrics"
import { LyricLine } from "./netease/types"
import { scrobble } from "./scrobble"
import { sessionGet, sessionRemove, sessionSet } from "./session_store"

export type PlayMode = "sequential" | "shuffle" | "repeat-one" | "repeat-all"
export type PlayerState = "idle" | "loading" | "playing" | "paused" | "error"

type PlayerEvent = {
  onStateChange?: (state: PlayerState) => void
  onMusicChange?: (music: Track | null) => void
  onProgressChange?: (current: number, duration: number) => void
  onQueueChange?: (queue: Track[]) => void
  onPlayModeChange?: (mode: PlayMode) => void
  onLyricsChange?: (lines: LyricLine[]) => void
  onError?: (error: string) => void
}

class Player {
  private player: AVPlayer | null = null
  private sourceReady = false
  private sourceGeneration = 0
  private sourceMusicId: string | null = null
  private currentMusic: Track | null = null
  private queue: Track[] = []
  private currentIndex = -1
  private playMode: PlayMode = "sequential"
  private state: PlayerState = "idle"
  private listeners: PlayerEvent[] = []
  private progressTimer: number | null = null
  private initialized = false
  private initPromise: Promise<void> | null = null
  private lyrics: LyricLine[] = []
  /** Track identity for the currently exposed lyrics; prevents stale cross-runtime UI. */
  private lyricsMusicId: string | null = null
  private lyricLoadGeneration = 0
  /** play(music) may pre-cut over before its activation await; playMusic reuses it. */
  private preparedMusicId: string | null = null
  private preparedResolveGeneration = 0
  private preparedLyricGeneration = 0
  private resolveGeneration = 0
  private snapshotGeneration = 0
  /** Indices played in shuffle mode, so "previous" walks the real history
   * instead of jumping to yet another random track. Most-recent last. */
  private shuffleHistory: number[] = []
  /** Relative AVPlayer gain 0…1 (not system hardware volume). */
  private volume = 1
  /** Cached Lock Screen artwork keyed by track id, so the 500ms progress tick
// doesn't hit the disk / network every time. Resolved once per track change. */
  private nowPlayingArtwork: UIImage | null = null
  private nowPlayingArtworkId: string | null = null
  private nowPlayingGeneration = 0
  /** Cross-runtime playback lease (Home tab / script-run / widget intents). */
  private leaseOwnerId = Player.runtimeOwnerId()
  private leaseToken = 0
  private leaseWatchTimer: number | null = null
  private yieldingForLease = false
  private interruptionAttached = false

  private static readonly STORAGE_QUEUE_KEY = "melox_player_queue"
  private static readonly STORAGE_INDEX_KEY = "melox_player_index"
  private static readonly STORAGE_MUSIC_KEY = "melox_player_current"
  private static readonly STORAGE_MODE_KEY = "melox_player_mode"
  private static readonly STORAGE_LEASE_KEY = "melox_playback_lease"
  private static readonly STORAGE_NOW_PLAYING_KEY = "melox_now_playing"
  /** Bumped on every session write so other runtimes can cheaply poll. */
  private static readonly STORAGE_SESSION_REV_KEY = "melox_session_rev"
  /** Live transport position for non-owner UIs (script page while Home plays). */
  private static readonly STORAGE_PROGRESS_KEY = "melox_playback_progress"
  private lastSeenSessionRev = 0
  private lastProgressPublishAt = 0
  /**
   * After remote/local stop, block MediaPlayer nowPlaying re-publish until the
   * user explicitly plays again. Prevents lease/hydrate ticks from resurrecting
   * the Lock Screen card right after swipe-away.
   */
  private nowPlayingDismissed = false

  private static runtimeOwnerId(): string {
    try {
      const env = (Script as { env?: string }).env
      if (typeof env === "string" && env.length > 0) return env
    } catch {
      // fall through
    }
    return "main"
  }

  private static readLease(): {
    owner: string
    token: number
    playing: boolean
    updatedAt: number
  } | null {
    const raw = sessionGet<{
      owner?: string
      token?: number
      playing?: boolean
      updatedAt?: number
    }>(Player.STORAGE_LEASE_KEY)
    if (!raw || typeof raw.owner !== "string") return null
    return {
      owner: raw.owner,
      token: typeof raw.token === "number" ? raw.token : 0,
      playing: !!raw.playing,
      updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : 0,
    }
  }

  async init(): Promise<void> {
    if (this.initialized) return
    if (this.initPromise) return this.initPromise

    this.initPromise = (async () => {
      await fileManager.init()
      await database.init()

      this.player = new AVPlayer()
      this.player.volume = this.volume
      this.player.onReadyToPlay = () => {
        if (
          this.sourceGeneration !== this.resolveGeneration ||
          this.sourceMusicId !== this.currentMusic?.id ||
          this.state !== "loading"
        ) return
        // Lost lease while resolving (another surface started playback).
        if (this.yieldIfForeignLease()) return
        if (!this.holdsPlaybackLease()) this.claimPlaybackLease()
        this.sourceReady = true
        // A source swap must begin at zero before any playing/state callback can
        // sample AVPlayer. Do not rely on the host's setSource reset semantics.
        if (this.player) {
          this.player.currentTime = 0
          this.player.volume = this.volume
        }
        const dur = this.player?.duration ?? 0
        this.listeners.forEach((l) => l.onProgressChange?.(0, isFinite(dur) ? dur : 0))
        this.setState("playing")
        this.player?.play()
        // Audio is genuinely starting now — this, not track selection, is what
        // NetEase's recent-play list should record.
        if (this.currentMusic) scrobble.markPlaying(this.currentMusic.neteaseId)
        if (isFinite(dur) && dur > 0) {
          if (this.currentMusic && (!this.currentMusic.duration || this.currentMusic.duration === 0)) {
            this.currentMusic = { ...this.currentMusic, duration: Math.round(dur) }
          }
        }
        this.startProgressTimer()
        this.publishProgressToSession(true)
        void this.updateNowPlayingInfo()
        void this.saveNowPlayingToStorage()
      }
      this.player.onEnded = () => this.handlePlaybackEnded()
      this.player.onError = (message) => {
        const music = this.currentMusic
        if (
          music &&
          this.sourceGeneration === this.resolveGeneration &&
          this.sourceMusicId === music.id
        ) this.failPlayback(music, `播放失败：${message}`)
      }

      // Do not mixWithOthers: a second MeloX runtime claiming playback should
      // interrupt the previous owner's AVPlayer via the audio session.
      SharedAudioSession.setCategory("playback", ["allowBluetoothA2DP", "allowAirPlay"])
      SharedAudioSession.setActive(true)
      this.attachInterruptionListener()
      this.setupMediaPlayerCommands()
      this.restoreSession()
      this.startLeaseWatch()
      this.initialized = true
    })()

    try {
      await this.initPromise
    } finally {
      this.initPromise = null
    }
  }

  private restoreSession() {
    this.applyPersistedSession({ emitWidget: true, force: true })
  }

  /**
   * Re-read queue / current track / mode from Storage.
   * Home tab and script-run are separate runtimes (two AVPlayer instances);
   * they share Storage for the same script. Call this on appear/resume so UI
   * metadata stays aligned after the other surface changed the session.
   * Does not steal live audio or auto-resume playback.
   * @returns true if in-memory session fields changed.
   */
  hydrateFromStorage(): boolean {
    // Always re-read App Group bus; force=false still updates when ids differ.
    return this.applyPersistedSession({ emitWidget: false, force: false })
  }

  /**
   * If another runtime holds the playback lease and is marked playing, stop
   * local AVPlayer so we never dual-play. Safe to call on appear/resume.
   */
  syncPlaybackLease(): void {
    this.yieldIfForeignLease()
  }

  /** True when this runtime currently owns the cross-entry lease. */
  holdsPlaybackLease(): boolean {
    const lease = Player.readLease()
    return !!lease && lease.owner === this.leaseOwnerId && lease.token === this.leaseToken
  }

  private bumpSessionRev(): void {
    const rev = Date.now()
    this.lastSeenSessionRev = rev
    sessionSet(Player.STORAGE_SESSION_REV_KEY, rev)
  }

  /** Latest session revision written by any runtime (shared Storage). */
  readSessionRev(): number {
    const rev = sessionGet<number>(Player.STORAGE_SESSION_REV_KEY)
    return typeof rev === "number" && Number.isFinite(rev) ? rev : 0
  }

  getLastSeenSessionRev(): number {
    return this.lastSeenSessionRev
  }

  private claimPlaybackLease(): void {
    this.leaseToken = Date.now()
    sessionSet(Player.STORAGE_LEASE_KEY, {
      owner: this.leaseOwnerId,
      token: this.leaseToken,
      playing: true,
      updatedAt: Date.now(),
    })
    this.bumpSessionRev()
  }

  private refreshLeaseHeartbeat(playing: boolean): void {
    if (!this.holdsPlaybackLease() && !playing) return
    if (playing && !this.holdsPlaybackLease()) {
      this.claimPlaybackLease()
      return
    }
    if (!this.holdsPlaybackLease()) return
    sessionSet(Player.STORAGE_LEASE_KEY, {
      owner: this.leaseOwnerId,
      token: this.leaseToken,
      playing,
      updatedAt: Date.now(),
    })
    this.bumpSessionRev()
  }

  private yieldIfForeignLease(): boolean {
    const lease = Player.readLease()
    if (!lease) return false
    if (lease.owner === this.leaseOwnerId && lease.token === this.leaseToken) return false
    // Another runtime claimed playback (or wrote a newer token). Always drop
    // local audio if we are loading/playing so dual-play cannot continue.
    if (this.state === "playing" || this.state === "loading") {
      this.yieldLocalPlayback()
      return true
    }
    // Even when paused, if foreign lease is actively playing, keep local idle
    // of timers so UI can show the shared session as remote-owned.
    if (lease.playing && this.state !== "idle") {
      this.stopProgressTimer()
    }
    return false
  }

  private yieldLocalPlayback(): void {
    if (this.yieldingForLease) return
    this.yieldingForLease = true
    try {
      // Invalidate in-flight resolve without clearing the shared session keys.
      this.resolveGeneration += 1
      this.sourceReady = false
      this.sourceMusicId = null
      this.player?.pause()
      this.player?.stop()
      this.stopProgressTimer()
      if (this.state === "playing" || this.state === "loading") {
        this.setState("paused")
      }
      MediaPlayer.playbackState = MediaPlayerPlaybackState.paused
    } finally {
      this.yieldingForLease = false
    }
  }

  private startLeaseWatch(): void {
    if (this.leaseWatchTimer != null) return
    const tick = () => {
      try {
        // Always hydrate from App Group bus — rev alone is not enough if a host
        // process missed an earlier Storage write.
        this.hydrateFromStorage()
        this.yieldIfForeignLease()
        // Keep heartbeat fresh while we own playback so others can detect us.
        if (this.holdsPlaybackLease() && (this.state === "playing" || this.state === "loading")) {
          this.refreshLeaseHeartbeat(true)
        }
      } catch {
        // ignore
      }
      this.leaseWatchTimer = setTimeout(tick, 700)
    }
    this.leaseWatchTimer = setTimeout(tick, 700)
  }

  /**
   * For UI providers: if another runtime bumped the shared session, hydrate and
   * re-align lease. Returns true when local metadata or transport state changed.
   */
  pullSharedSession(): boolean {
    let changed = false
    try {
      const rev = this.readSessionRev()
      if (rev > this.lastSeenSessionRev) {
        changed = this.hydrateFromStorage() || changed
        // hydrate updates lastSeenSessionRev from storage; if still behind, force.
        if (rev > this.lastSeenSessionRev) this.lastSeenSessionRev = rev
        changed = true
      } else if (this.currentMusic == null && this.queue.length === 0) {
        // Cold start with no local session — try once even if rev is 0/stale.
        changed = this.hydrateFromStorage() || changed
      }
      const before = this.state
      this.syncPlaybackLease()
      if (this.state !== before) changed = true
    } catch {
      // best-effort
    }
    return changed
  }

  private attachInterruptionListener(): void {
    if (this.interruptionAttached) return
    this.interruptionAttached = true
    SharedAudioSession.addInterruptionListener((type) => {
      // When another MeloX runtime activates playback category, this surface
      // receives began and must stop dual audio immediately.
      if (type === "began") {
        if (this.state === "playing" || this.state === "loading") {
          this.yieldLocalPlayback()
        }
      }
    })
  }

  private async activateExclusiveSession(): Promise<void> {
    try {
      await SharedAudioSession.setCategory("playback", [
        "allowBluetoothA2DP",
        "allowAirPlay",
      ])
      await SharedAudioSession.setActive(true)
    } catch {
      try {
        SharedAudioSession.setCategory("playback", ["allowBluetoothA2DP", "allowAirPlay"])
        SharedAudioSession.setActive(true)
      } catch {
        // best-effort
      }
    }
  }

  /** Release the playback audio session so the system can drop Now Playing. */
  private async deactivatePlaybackSession(): Promise<void> {
    try {
      await SharedAudioSession.setActive(false, ["notifyOthersOnDeactivation"])
    } catch {
      try {
        await SharedAudioSession.setActive(false)
      } catch {
        // best-effort — some hosts ignore deactivation while minimized
      }
    }
  }

  private applyPersistedSession(options: {
    emitWidget: boolean
    force: boolean
  }): boolean {
    const queue = sessionGet<Track[]>(Player.STORAGE_QUEUE_KEY)
    const index = sessionGet<number>(Player.STORAGE_INDEX_KEY)
    const music = sessionGet<Track>(Player.STORAGE_MUSIC_KEY)
    const mode = sessionGet<PlayMode>(Player.STORAGE_MODE_KEY)
    const rev = this.readSessionRev()
    if (rev > 0) this.lastSeenSessionRev = rev

    let changed = false

    if (queue && queue.length > 0) {
      // Persisted index can be stale (queue trimmed elsewhere / corrupted
      // storage). Clamp into [0, length-1] so currentIndex never points past
      // the array — an out-of-range index breaks next/previous and can-next.
      const nextIndex =
        index === null
          ? Math.max(0, Math.min(this.currentIndex, queue.length - 1))
          : Math.max(0, Math.min(index, queue.length - 1))
      const queueChanged =
        options.force ||
        this.queue.length !== queue.length ||
        this.queue.some((t, i) => t.id !== queue[i]?.id)
      const indexChanged = this.currentIndex !== nextIndex
      if (queueChanged || indexChanged) {
        this.queue = queue
        this.currentIndex = nextIndex
        // Foreign queue rewrite invalidates local shuffle history indices.
        if (queueChanged) this.shuffleHistory = []
        changed = true
        this.listeners.forEach((l) => l.onQueueChange?.(queue))
      }
    }

    if (music) {
      const musicChanged = options.force || this.currentMusic?.id !== music.id
      if (musicChanged) {
        const previousMusicId = this.currentMusic?.id
        this.currentMusic = music
        if (previousMusicId !== music.id) {
          this.lyricLoadGeneration += 1
          this.lyrics = []
          this.lyricsMusicId = null
          this.listeners.forEach((l) => l.onLyricsChange?.([]))
          const lyricGeneration = this.lyricLoadGeneration
          void this.loadLyrics(music.neteaseId, undefined, music.id, lyricGeneration)
        }
        changed = true
        this.listeners.forEach((l) => l.onMusicChange?.(music))
      } else if (
        this.currentMusic &&
        (this.currentMusic.title !== music.title ||
          this.currentMusic.artist !== music.artist ||
          this.currentMusic.coverUrl !== music.coverUrl ||
          this.currentMusic.isFavorite !== music.isFavorite)
      ) {
        this.currentMusic = { ...this.currentMusic, ...music, id: this.currentMusic.id }
        changed = true
        this.listeners.forEach((l) => l.onMusicChange?.(this.currentMusic))
      }
    }

    if (mode && (options.force || this.playMode !== mode)) {
      if (mode !== "shuffle") this.shuffleHistory = []
      else if (this.playMode !== "shuffle") this.shuffleHistory = []
      this.playMode = mode
      changed = true
      this.listeners.forEach((l) => l.onPlayModeChange?.(mode))
    }

    if (options.emitWidget) {
      // Refresh widget snapshot from restored session.
      void this.saveNowPlayingToStorage()
    }
    return changed
  }

  /**
   * Called after the current track changes. Endless-stream modes use this to
   * top up the queue. Registered rather than imported so the player keeps no
   * dependency on those modes.
   */
  private trackAdvanceHook: (() => void) | null = null

  setTrackAdvanceHook(hook: (() => void) | null): void {
    this.trackAdvanceHook = hook
  }

  /**
   * Called on each progress tick and on transport changes, with the current
   * position. Used to drive out-of-app lyric surfaces. Registered rather than
   * imported so the player stays independent of them.
   */
  private progressObserver:
    | ((track: Track | null, lyrics: LyricLine[], position: number, playing: boolean) => void)
    | null = null

  setProgressObserver(
    observer:
      | ((track: Track | null, lyrics: LyricLine[], position: number, playing: boolean) => void)
      | null,
  ): void {
    this.progressObserver = observer
  }

  private notifyProgressObserver(): void {
    const observer = this.progressObserver
    if (!observer) return
    // Only the runtime that actually owns the audio may drive these surfaces,
    // otherwise two runtimes would fight over the same Live Activity.
    if (!this.holdsPlaybackLease()) return
    const track = this.currentMusic
    const positionValid = this.sourceReady && this.sourceMusicId === track?.id
    const position = positionValid ? this.player?.currentTime ?? 0 : 0
    try {
      observer(
        track,
        this.lyricsMusicId === track?.id ? this.lyrics : [],
        isFinite(position) ? position : 0,
        this.state === "playing",
      )
    } catch {
      // An observer must never break playback.
    }
  }

  on(events: PlayerEvent): () => void {
    this.listeners.push(events)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== events)
    }
  }

  async play(music?: Track): Promise<void> {
    // New play session — allow Lock Screen / CC Now Playing again.
    this.nowPlayingDismissed = false
    // Claim exclusive lease before any audio so other MeloX runtimes yield.
    this.hydrateFromStorage()
    if (music && this.currentMusic?.id !== music.id) {
      // Public play(music) has an await before playMusic(). Cut over lyric
      // identity now so the previous request cannot commit during activation.
      this.resolveGeneration += 1
      this.lyricLoadGeneration += 1
      this.sourceReady = false
      this.sourceMusicId = null
      this.stopProgressTimer()
      this.currentMusic = music
      this.lyrics = []
      this.lyricsMusicId = null
      this.listeners.forEach((l) => l.onLyricsChange?.([]))
      this.listeners.forEach((l) => l.onMusicChange?.(music))
      this.preparedMusicId = music.id
      this.preparedResolveGeneration = this.resolveGeneration
      this.preparedLyricGeneration = this.lyricLoadGeneration
    }
    const requestedMusicId = music?.id
    const requestedResolveGeneration = music ? this.resolveGeneration : 0
    const requestedLyricGeneration = music ? this.lyricLoadGeneration : 0
    this.claimPlaybackLease()
    await this.activateExclusiveSession()
    if (
      requestedMusicId &&
      (this.currentMusic?.id !== requestedMusicId ||
        this.resolveGeneration !== requestedResolveGeneration ||
        this.lyricLoadGeneration !== requestedLyricGeneration)
    ) return
    this.applyRemoteCommands()

    if (music) {
      // Single-track play: queue becomes just this song (not the surrounding list),
      // so any previous playlist attribution no longer applies.
      this.setHistorySource(0)
      this.setQueue([music], 0)
      await this.playAtIndex(0)
    } else if (this.state === "paused") {
      if (!this.sourceReady && this.currentMusic) {
        await this.playMusic(this.currentMusic)
      } else {
        if (!this.holdsPlaybackLease()) this.claimPlaybackLease()
        this.player?.play()
        this.setState("playing")
        this.startProgressTimer()
        this.publishProgressToSession(true)
        void this.updateNowPlayingInfo()
        void this.saveNowPlayingToStorage()
      }
    } else if (this.currentMusic) {
      await this.playMusic(this.currentMusic)
    }
  }

  async pause(): Promise<void> {
    // Claim lease as paused so the other runtime (Home/script/widget) sees a
    // foreign owner and yields its AVPlayer — otherwise dual-entry pause only
    // stops the local instance while the other keeps sounding.
    this.claimPlaybackLease()
    this.refreshLeaseHeartbeat(false)
    if (this.state === "loading") this.resolveGeneration += 1
    this.player?.pause()
    this.setState("paused")
    this.stopProgressTimer()
    MediaPlayer.playbackState = MediaPlayerPlaybackState.paused
    void this.updateNowPlayingInfo()
    void this.saveNowPlayingToStorage()
  }

  stop(): void {
    // End the Now Playing session (Lock Screen swipe-away / remote stop).
    this.nowPlayingDismissed = true
    // Claim lease as not-playing so Home/script/widget yield and UI clears.
    this.claimPlaybackLease()
    this.refreshLeaseHeartbeat(false)
    // Report what was listened to before tearing the session down.
    scrobble.finishTrack(this.listenedSeconds())
    // Tear down out-of-app surfaces; there is no longer anything playing.
    this.progressObserver?.(null, [], 0, false)
    // Invalidate source/lyrics work that could otherwise commit after stop.
    this.resolveGeneration += 1
    this.snapshotGeneration += 1
    this.sourceReady = false
    this.sourceMusicId = null
    this.stopProgressTimer()
    try {
      this.player?.pause()
      this.player?.stop()
    } catch {
      // best-effort
    }
    // Clear current track *before* setState so idle path cannot republish progress.
    this.currentMusic = null
    this.lyrics = []
    this.setState("idle")
    this.listeners.forEach((l) => l.onMusicChange?.(null))
    this.listeners.forEach((l) => l.onLyricsChange?.([]))
    // Drop persisted "current" so hydrate/lease polls do not revive a session.
    // Queue is kept so the user can resume from the same list later.
    sessionRemove(Player.STORAGE_MUSIC_KEY)
    sessionRemove(Player.STORAGE_PROGRESS_KEY)
    sessionRemove(Player.STORAGE_NOW_PLAYING_KEY)
    this.bumpSessionRev()
    // System Lock Screen dismiss: stopped + cleared info + no remote commands +
    // deactivated playback session (notify others).
    try {
      MediaPlayer.playbackState = MediaPlayerPlaybackState.stopped
      MediaPlayer.nowPlayingInfo = null
      MediaPlayer.setAvailableCommands([])
    } catch {
      // ignore
    }
    this.nowPlayingArtwork = null
    this.nowPlayingArtworkId = null
    void this.deactivatePlaybackSession()
    void this.saveNowPlayingToStorage()
    void this.clearOnlineCacheQuietly()
  }

  /** Peek the track/index that next() would play (no side effects). */
  peekNext(): { index: number; track: Track } | null {
    const index = this.getNextIndex()
    if (index < 0 || index >= this.queue.length) return null
    const track = this.queue[index]
    return track ? { index, track } : null
  }

  /**
   * Peek previous skip target. `seekToStart` means previous() would only restart
   * the current track (currentTime > 3).
   */
  peekPrevious(): { index: number; track: Track; seekToStart: boolean } | null {
    if (this.getCurrentTime() > 3) {
      if (!this.currentMusic || this.currentIndex < 0) return null
      return { index: this.currentIndex, track: this.currentMusic, seekToStart: true }
    }
    const index = this.getPreviousIndex()
    if (index < 0 || index >= this.queue.length) return null
    const track = this.queue[index]
    return track ? { index, track, seekToStart: false } : null
  }
  /**
   * Publish widget/Lock Screen metadata immediately using local cover only.
   * Never waits on network cover download.
   */
  async publishNowPlayingFast(
    music?: Track | null,
    isPlaying?: boolean,
    queueIndex?: number,
  ): Promise<string> {
    if (this.nowPlayingDismissed && music !== null) {
      // Still allow explicit clear (music === null) after dismiss.
      if (music === undefined && !this.currentMusic) {
        sessionRemove(Player.STORAGE_NOW_PLAYING_KEY)
        this.bumpSessionRev()
        this.reloadWidgets()
      }
      return ""
    }
    const track = music === undefined ? this.currentMusic : music
    if (!track) {
      this.snapshotGeneration += 1
      sessionRemove(Player.STORAGE_NOW_PLAYING_KEY)
      this.bumpSessionRev()
      this.reloadWidgets()
      return ""
    }

    const index =
      typeof queueIndex === "number"
        ? queueIndex
        : this.currentMusic?.id === track.id
          ? this.currentIndex
          : this.queue.findIndex((t) => t.id === track.id)
    const effectiveIndex = index >= 0 ? index : this.currentIndex
    const loops = this.playMode === "repeat-all" || this.playMode === "shuffle"

    const generation = ++this.snapshotGeneration
    let coverPath = ""
    try {
      coverPath = await fileManager.findLocalWidgetCover(track.id)
    } catch {
      coverPath = ""
    }
    if (generation !== this.snapshotGeneration) return ""

    const playing =
      typeof isPlaying === "boolean"
        ? isPlaying
        : this.state === "playing" || this.state === "loading"

    sessionSet(Player.STORAGE_NOW_PLAYING_KEY, {
      track_id: track.id || "",
      title: track.title || "未知歌曲",
      artist: track.artist || "未知艺人",
      album: track.album || "",
      cover_url: track.coverUrl ?? "",
      cover_path: coverPath,
      is_playing: playing,
      can_prev: loops || effectiveIndex > 0,
      can_next: loops || effectiveIndex < this.queue.length - 1,
      play_mode: this.playMode,
      is_vip: isVipTrack(track),
    })
    this.bumpSessionRev()
    this.reloadWidgets()
    return coverPath
  }

  async next(options?: { waitForSource?: boolean; index?: number }): Promise<void> {
    const nextIndex =
      typeof options?.index === "number" ? options.index : this.getNextIndex()
    if (nextIndex !== -1) await this.playAtIndex(nextIndex, options, "forward")
  }

  async previous(options?: { waitForSource?: boolean; index?: number }): Promise<void> {
    // If a concrete index is provided (widget optimistic skip), honor it. The
    // widget derived it from peekPrevious(), which already popped shuffle history.
    if (typeof options?.index === "number") {
      await this.playAtIndex(options.index, options, "back")
      return
    }
    if (this.getCurrentTime() > 3) {
      this.seek(0)
      return
    }
    const prevIndex = this.getPreviousIndex()
    if (prevIndex !== -1) await this.playAtIndex(prevIndex, options, "back")
  }

  seek(time: number): void {
    if (!this.player || !this.sourceReady || this.sourceMusicId !== this.currentMusic?.id) return
    this.stopProgressTimer()
    this.player.currentTime = time
    this.listeners.forEach((l) => l.onProgressChange?.(time, this.player!.duration))
    if (this.state === "playing") this.startProgressTimer(true)
  }

  getVolume(): number {
    return this.player?.volume ?? this.volume
  }

  setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value))
    if (this.player) this.player.volume = this.volume
  }

  /**
   * Bumped whenever the queue is wholly replaced (not when it is appended to or
   * edited). Endless-stream modes watch this to notice the user starting some
   * unrelated playback.
   */
  private queueEpoch = 0

  /** Identity of the current queue; changes only on a full replacement. */
  getQueueEpoch(): number {
    return this.queueEpoch
  }

  setQueue(queue: Track[], startIndex = 0): void {
    this.queue = queue
    this.currentIndex = startIndex
    this.queueEpoch += 1
    // A new queue invalidates any shuffle history (old indices point elsewhere).
    this.shuffleHistory = []
    sessionSet(Player.STORAGE_QUEUE_KEY, queue)
    sessionSet(Player.STORAGE_INDEX_KEY, startIndex)
    this.bumpSessionRev()
    this.listeners.forEach((l) => l.onQueueChange?.(queue))
  }

  /**
   * Append tracks to the end of the queue without disturbing playback or the
   * current index. Used by endless streams (personal FM) to extend the queue.
   */
  appendToQueue(tracks: Track[]): void {
    if (tracks.length === 0) return
    this.queue = [...this.queue, ...tracks]
    // Appending never shifts existing indices, so shuffle history stays valid.
    this.persistQueue()
    this.listeners.forEach((l) => l.onQueueChange?.(this.queue))
    void this.saveNowPlayingToStorage()
  }

  /** Insert after the current track without starting playback. */
  enqueueNext(music: Track): void {
    const insertIndex = this.currentIndex < 0 ? this.queue.length : this.currentIndex + 1
    this.queue.splice(insertIndex, 0, music)
    // Keep shuffle history valid: entries at/after the insertion point shift +1.
    this.shuffleHistory = this.shuffleHistory.map((i) => (i >= insertIndex ? i + 1 : i))
    this.persistQueue()
    // Queue grew after the current track → widget can_next may have flipped.
    void this.saveNowPlayingToStorage()
  }

  /** Insert after current and start playing immediately. */
  async playNext(music: Track): Promise<void> {
    const insertIndex = this.currentIndex < 0 ? 0 : this.currentIndex + 1
    this.queue.splice(insertIndex, 0, music)
    this.shuffleHistory = this.shuffleHistory.map((i) => (i >= insertIndex ? i + 1 : i))
    if (this.playMode === "shuffle" && this.currentIndex >= 0) {
      this.shuffleHistory.push(this.currentIndex)
    }
    this.currentIndex = insertIndex
    this.persistQueue()
    await this.playMusic(music)
  }

  /**
   * Replace the queue and start playing. `sourceId` is the playlist/album the
   * list came from; it is reported with playback logs so NetEase can attribute
   * the listen. Omit it for ad-hoc lists.
   */
  async playTracks(tracks: Track[], startIndex = 0, sourceId?: number): Promise<void> {
    if (tracks.length === 0) return
    this.nowPlayingDismissed = false
    this.setHistorySource(sourceId)
    this.setQueue(tracks, startIndex)
    await this.playAtIndex(startIndex)
  }

  async playQueueIndex(index: number): Promise<void> {
    await this.playAtIndex(index, undefined, "forward")
  }

  removeFromQueue(index: number): void {
    if (index < 0 || index >= this.queue.length) return
    // Queue indices shift on removal; drop shuffle history rather than remap it.
    this.shuffleHistory = []
    const removingCurrent = index === this.currentIndex
    this.queue.splice(index, 1)
    if (this.queue.length === 0) {
      this.currentIndex = -1
      this.persistQueue()
      this.stop()
      return
    }
    if (index < this.currentIndex) {
      this.currentIndex -= 1
    } else if (removingCurrent) {
      // Stay on the same slot (now the next track), or clamp to end.
      if (this.currentIndex >= this.queue.length) this.currentIndex = this.queue.length - 1
      this.persistQueue()
      void this.playAtIndex(this.currentIndex)
      return
    }
    this.persistQueue()
    // Removing a track before/after current shifts can_prev/can_next on the widget.
    void this.saveNowPlayingToStorage()
  }

  clearQueue(keepCurrent = true): void {
    this.shuffleHistory = []
    if (keepCurrent && this.currentMusic && this.currentIndex >= 0) {
      this.queue = [this.currentMusic]
      this.currentIndex = 0
    } else {
      this.queue = []
      this.currentIndex = -1
      this.stop()
    }
    this.persistQueue()
  }

  private persistQueue() {
    sessionSet(Player.STORAGE_QUEUE_KEY, this.queue)
    sessionSet(Player.STORAGE_INDEX_KEY, this.currentIndex)
    this.bumpSessionRev()
    this.listeners.forEach((l) => l.onQueueChange?.(this.queue))
  }

  setPlayMode(mode: PlayMode): void {
    // Leaving shuffle drops its history; entering fresh shuffle starts clean.
    if (mode !== "shuffle") this.shuffleHistory = []
    else if (this.playMode !== "shuffle") this.shuffleHistory = []
    this.playMode = mode
    sessionSet(Player.STORAGE_MODE_KEY, mode)
    this.bumpSessionRev()
    this.listeners.forEach((l) => l.onPlayModeChange?.(mode))
    void this.saveNowPlayingToStorage()
  }

  getState(): PlayerState {
    return this.state
  }
  getCurrentMusic(): Track | null {
    return this.currentMusic
  }
  getQueue(): Track[] {
    return this.queue
  }
  getPlayMode(): PlayMode {
    return this.playMode
  }
  getCurrentIndex(): number {
    return this.currentIndex
  }
  /**
   * Playlist/album id the current queue came from, reported alongside playback
   * logs so NetEase can attribute the listen to its source.
   */
  private historySourceId = 0

  /** Record where the upcoming queue came from. 0 means "no known source". */
  setHistorySource(sourceId?: number): void {
    this.historySourceId = Number.isFinite(sourceId) && (sourceId ?? 0) > 0 ? sourceId! : 0
  }

  /**
   * Seconds actually listened of the current song. Only trusted when the local
   * AVPlayer really backs the current track — during a source swap its time
   * still belongs to the previous song.
   */
  private listenedSeconds(): number {
    if (!this.sourceReady || this.sourceMusicId !== this.currentMusic?.id) return 0
    const time = this.player?.currentTime ?? 0
    if (!isFinite(time) || time <= 0) return 0
    const duration = this.trackDurationSeconds()
    return duration > 0 ? Math.min(time, duration) : time
  }

  /** Whole duration of the current song, for reporting a completed listen. */
  private trackDurationSeconds(): number {
    const local = this.player?.duration ?? 0
    if (isFinite(local) && local > 0) return local
    const known = this.currentMusic?.duration ?? 0
    return isFinite(known) && known > 0 ? known : 0
  }

  getCurrentTime(): number {
    // Control paths (previous-seek threshold, MediaPlayer) must use the local
    // AVPlayer only. Cross-entry UI reads progress via readRemoteProgress().
    return this.player?.currentTime ?? 0
  }
  /** Track whose source currently backs AVPlayer time; null during source swaps. */
  getLocalProgressTrackId(): string | null {
    return this.sourceReady ? this.sourceMusicId : null
  }
  getDuration(): number {
    const local = this.player?.duration ?? 0
    if (isFinite(local) && local > 0) return local
    if (this.currentMusic?.duration && this.currentMusic.duration > 0) {
      return this.currentMusic.duration
    }
    return 0
  }

  /**
   * Shared progress for UIs whose local AVPlayer is not the audio owner.
   * When the snapshot was taken while playing, advance by wall-clock so the
   * bar keeps moving between file polls.
   */
  readRemoteProgress(): { current: number; duration: number; trackId: string; playing: boolean } | null {
    type Prog = {
      track_id?: string
      current?: number
      position?: number
      duration?: number
      playing?: boolean
      is_playing?: boolean
      updatedAt?: number
      progress_updated_at?: number
    }
    let snap = sessionGet<Prog>(Player.STORAGE_PROGRESS_KEY)
    // Fallback: fields embedded on now_playing (written by publishProgressToSession).
    if (!snap || (typeof snap.current !== "number" && typeof snap.position !== "number")) {
      const np = sessionGet<Prog>(Player.STORAGE_NOW_PLAYING_KEY)
      if (np && (typeof np.position === "number" || typeof np.current === "number")) {
        snap = {
          track_id: np.track_id,
          current: typeof np.position === "number" ? np.position : np.current,
          duration: np.duration,
          playing: np.is_playing ?? np.playing,
          updatedAt: np.progress_updated_at ?? np.updatedAt,
        }
      }
    }
    if (!snap) return null
    const trackId = typeof snap.track_id === "string" ? snap.track_id : ""
    let current =
      typeof snap.current === "number" && isFinite(snap.current)
        ? snap.current
        : typeof snap.position === "number" && isFinite(snap.position)
          ? snap.position
          : 0
    let duration =
      typeof snap.duration === "number" && isFinite(snap.duration) && snap.duration > 0
        ? snap.duration
        : 0
    // Fill duration from hydrated current track when publisher lacked AVPlayer dur.
    if (duration <= 0 && this.currentMusic?.duration && this.currentMusic.duration > 0) {
      duration = this.currentMusic.duration
    }
    const playing = !!(snap.playing ?? snap.is_playing)
    const updatedAt =
      typeof snap.updatedAt === "number"
        ? snap.updatedAt
        : typeof snap.progress_updated_at === "number"
          ? snap.progress_updated_at
          : 0
    if (playing && updatedAt > 0) {
      const drift = Math.max(0, (Date.now() - updatedAt) / 1000)
      current += drift
    }
    if (duration > 0) current = Math.min(current, duration)
    current = Math.max(0, current)
    return { current, duration, trackId, playing }
  }

  private publishProgressToSession(force = false): void {
    if (this.nowPlayingDismissed) return
    // If *this* runtime is audibly playing, publish regardless of lease bookkeeping
    // quirks — remote UIs only care that someone is writing the clock.
    const locallyActive = this.state === "playing" || this.state === "loading"
    if (!locallyActive && !force) return
    if (!locallyActive && force && !this.currentMusic) return

    const now = Date.now()
    // ~0.5s matches the progress timer; remote bar interpolates between writes.
    if (!force && now - this.lastProgressPublishAt < 450) return
    this.lastProgressPublishAt = now
    const music = this.currentMusic
    if (!music) return
    const current = this.player?.currentTime ?? 0
    let duration = this.player?.duration ?? 0
    if (!isFinite(duration) || duration <= 0) duration = music.duration || 0
    if (!isFinite(duration) || duration < 0) duration = 0
    const payload = {
      track_id: music.id,
      current: isFinite(current) ? Math.max(0, current) : 0,
      duration,
      playing: locallyActive,
      updatedAt: now,
    }
    sessionSet(Player.STORAGE_PROGRESS_KEY, payload)

    // Also stamp onto now_playing so a single file read can drive remote UI if
    // the dedicated progress key is missed for any reason.
    try {
      const np = sessionGet<Record<string, unknown>>(Player.STORAGE_NOW_PLAYING_KEY)
      if (np && typeof np === "object") {
        sessionSet(Player.STORAGE_NOW_PLAYING_KEY, {
          ...np,
          position: payload.current,
          duration: payload.duration || np.duration || 0,
          is_playing: payload.playing,
          progress_updated_at: now,
        })
      }
    } catch {
      // best-effort
    }
  }
  getLyrics(): LyricLine[] {
    return this.currentMusic && this.lyricsMusicId === this.currentMusic.id ? this.lyrics : []
  }

  /**
   * Reflect a favorite toggle made elsewhere into the in-memory queue + current
   * track so player-driven UI (now playing star, queue rows) stays consistent
   * without a reload. Fires onMusicChange when the current track is affected.
   */
  setFavoriteFlag(id: string, favorite: boolean): void {
    let currentChanged = false
    for (let i = 0; i < this.queue.length; i++) {
      const t = this.queue[i]
      if (t.id === id && t.isFavorite !== favorite) {
        this.queue[i] = { ...t, isFavorite: favorite }
        if (i === this.currentIndex) currentChanged = true
      }
    }
    if (this.currentMusic?.id === id && this.currentMusic.isFavorite !== favorite) {
      this.currentMusic = { ...this.currentMusic, isFavorite: favorite }
      currentChanged = true
    }
    if (currentChanged) {
      this.listeners.forEach((l) => l.onMusicChange?.(this.currentMusic))
    }
  }

  private async playMusic(
    music: Track,
    options?: { waitForSource?: boolean },
  ): Promise<void> {
    // Invalidate old source/lyric work synchronously. No previous-track result
    // may commit while lease/session activation for the new track is awaiting.
    const prepared =
      this.preparedMusicId === music.id &&
      this.preparedResolveGeneration === this.resolveGeneration &&
      this.preparedLyricGeneration === this.lyricLoadGeneration
    const generation = prepared ? this.resolveGeneration : ++this.resolveGeneration
    const lyricGeneration = prepared ? this.lyricLoadGeneration : ++this.lyricLoadGeneration
    this.preparedMusicId = null
    this.preparedResolveGeneration = 0
    this.preparedLyricGeneration = 0
    // Sample the outgoing song's played position BEFORE invalidating the
    // source, otherwise every skip would be reported as zero seconds.
    const outgoingSeconds = this.listenedSeconds()
    this.sourceReady = false
    this.sourceMusicId = null
    this.stopProgressTimer()
    void scrobble.beginTrack(music.neteaseId, this.historySourceId, outgoingSeconds)
    this.currentMusic = music
    try {
      this.trackAdvanceHook?.()
    } catch {
      // A misbehaving hook must never break playback.
    }
    this.lyrics = []
    this.lyricsMusicId = null
    this.listeners.forEach((l) => l.onLyricsChange?.([]))
    this.listeners.forEach((l) => l.onMusicChange?.(music))

    // Take ownership before resolving audio so Home/script/widget cannot dual-play.
    this.nowPlayingDismissed = false
    this.claimPlaybackLease()
    await this.activateExclusiveSession()
    this.applyRemoteCommands()

    // Authentication is sampled only after the synchronous generation/identity cutover.
    const authBaseline = await authStore.snapshot()
    if (generation !== this.resolveGeneration || !this.holdsPlaybackLease()) return
    this.sourceReady = false
    this.sourceMusicId = null
    this.setState("loading")
    sessionSet(Player.STORAGE_MUSIC_KEY, music)
    sessionSet(Player.STORAGE_INDEX_KEY, this.currentIndex)
    this.bumpSessionRev()

    // WidgetKit often defers reloads until the App Intent finishes. Publish local
    // metadata first so Home Screen can flip title/art before audio resolves.
    await this.publishNowPlayingFast(music, true, this.currentIndex)
    if (generation !== this.resolveGeneration || this.currentMusic?.id !== music.id) return
    void this.saveNowPlayingToStorage()
    void this.loadLyrics(music.neteaseId, generation, music.id, lyricGeneration)

    const waitForSource = options?.waitForSource !== false
    const resolveAndPlay = async () => {
      // Drop previous online stream leftovers before resolving a new source.
      await this.clearOnlineCacheQuietly()
      if (generation !== this.resolveGeneration || this.currentMusic?.id !== music.id) return

      let audioUrl: string | undefined
      let isLocalFile = false

      if (music.isDownloaded) {
        const localPath = await fileManager.findAudioPath(music.id)
        if (localPath) {
          audioUrl = localPath
          isLocalFile = true
        }
      }

      if (!audioUrl) {
        try {
          const source = await neteaseAPI.playbackSource(
            music.neteaseId,
            undefined,
            authBaseline,
          )
          const currentAuth = await authStore.snapshot()
          if (
            generation !== this.resolveGeneration ||
            currentAuth.token !== authBaseline.token ||
            !this.holdsPlaybackLease()
          ) return
          audioUrl = source.url
          // Keep remote URL only in memory for this session — never as library cache.
          if (this.currentMusic?.id === music.id) {
            this.currentMusic = { ...music, audioUrl: undefined }
          }
        } catch (error) {
          if (generation !== this.resolveGeneration) return
          this.failPlayback(music, friendlyPlaybackError(error))
          return
        }
      }

      const finalAuth = await authStore.snapshot()
      if (
        generation !== this.resolveGeneration ||
        this.currentMusic?.id !== music.id ||
        finalAuth.token !== authBaseline.token ||
        !this.holdsPlaybackLease()
      ) return

      if (!audioUrl) {
        this.failPlayback(music, "无可用播放地址")
        return
      }

      this.sourceGeneration = generation
      this.sourceMusicId = music.id
      const success = this.player?.setSource(audioUrl)
      if (!success) {
        this.failPlayback(music, "加载音频失败")
        return
      }

      try {
        // Online plays must not persist remote stream URLs into the library DB.
        await database.upsertTrack({
          ...music,
          audioUrl: isLocalFile ? audioUrl : undefined,
          isDownloaded: isLocalFile ? true : music.isDownloaded,
        })
        await database.updatePlayCount(music.id)
      } catch {
        // local stats are optional
      }
    }

    if (waitForSource) {
      await resolveAndPlay()
    } else {
      // Long-lived UI runtimes may choose optimistic return. Short-lived Widget
      // intents now wait explicitly and no longer use this branch.
      void resolveAndPlay().catch((error) => {
        if (generation === this.resolveGeneration) {
          this.failPlayback(music, friendlyPlaybackError(error))
        }
      })
    }
  }

  private failPlayback(music: Track, message: string) {
    if (this.currentMusic?.id !== music.id) return
    this.sourceReady = false
    this.sourceMusicId = null
    this.setState("error")
    this.stopProgressTimer()
    MediaPlayer.playbackState = MediaPlayerPlaybackState.paused
    this.listeners.forEach((l) => l.onError?.(`「${music.title}」${message}`))
    void this.updateNowPlayingInfo()
    void this.saveNowPlayingToStorage()
  }

  private async clearOnlineCacheQuietly() {
    try {
      await fileManager.clearOnlinePlaybackCache()
    } catch {
      // best-effort
    }
  }

  private async loadLyrics(
    songId: number,
    resolveGeneration?: number,
    musicId = this.currentMusic?.id,
    lyricGeneration = this.lyricLoadGeneration,
  ) {
    if (!musicId) return
    const title = this.currentMusic?.title
    try {
      const lines = await neteaseAPI.lyrics(songId)
      if (
        lyricGeneration === this.lyricLoadGeneration &&
        (resolveGeneration == null || resolveGeneration === this.resolveGeneration) &&
        this.currentMusic?.id === musicId &&
        this.currentMusic?.neteaseId === songId
      ) {
        this.lyrics = lines
        this.lyricsMusicId = musicId
        this.listeners.forEach((l) => l.onLyricsChange?.(lines))
        // Lyrics arrive after the track starts, so the Lock Screen needs an
        // explicit nudge to replace its placeholder with a real line.
        this.notifyProgressObserver()
        // Publish the official lyrics immediately, then upgrade in the
        // background if AMLL has a richer word-timed document for this track.
        void this.upgradeLyricsFromAmll(songId, title, lines, {
          resolveGeneration,
          musicId,
          lyricGeneration,
        })
      }
    } catch {
      if (
        lyricGeneration === this.lyricLoadGeneration &&
        (resolveGeneration == null || resolveGeneration === this.resolveGeneration) &&
        this.currentMusic?.id === musicId &&
        this.currentMusic?.neteaseId === songId
      ) {
        this.lyrics = []
        this.lyricsMusicId = musicId
        this.listeners.forEach((l) => l.onLyricsChange?.([]))
      }
    }
  }

  /**
   * Replace the already-published official lyrics with an AMLL TTML document
   * when one exists. Runs detached so the first paint never waits on it, and
   * re-checks every generation guard before publishing because the user may
   * have skipped tracks in the meantime.
   */
  private async upgradeLyricsFromAmll(
    songId: number,
    title: string | undefined,
    officialLines: LyricLine[],
    guards: { resolveGeneration?: number; musicId: string; lyricGeneration: number },
  ) {
    let amllLines: LyricLine[]
    try {
      amllLines = await fetchAmllLyrics(songId, title)
    } catch {
      return
    }
    if (amllLines.length === 0) return
    if (
      guards.lyricGeneration !== this.lyricLoadGeneration ||
      (guards.resolveGeneration != null && guards.resolveGeneration !== this.resolveGeneration) ||
      this.currentMusic?.id !== guards.musicId ||
      this.currentMusic?.neteaseId !== songId
    ) return
    // Another loader may have replaced the lyrics while the request was in
    // flight; only upgrade the exact set this call was started for.
    if (this.lyricsMusicId !== guards.musicId || this.lyrics !== officialLines) return
    const merged = mergeAmllWithOfficial(amllLines, officialLines)
    this.lyrics = merged
    this.listeners.forEach((l) => l.onLyricsChange?.(merged))
    // Better timing just arrived; let out-of-app surfaces resync.
    this.notifyProgressObserver()
  }

  private async playAtIndex(
    index: number,
    options?: { waitForSource?: boolean },
    direction?: "forward" | "back",
  ): Promise<void> {
    if (index >= 0 && index < this.queue.length) {
      // In shuffle, remember where we came from so previous() can retrace the
      // real listening order instead of jumping to a fresh random track.
      if (this.playMode === "shuffle") {
        if (direction === "forward" && this.currentIndex >= 0) {
          this.shuffleHistory.push(this.currentIndex)
          if (this.shuffleHistory.length > 200) this.shuffleHistory.shift()
        } else if (direction === "back") {
          // Consume the history entry we just retraced to (the topmost valid
          // one, matching getPreviousIndex) so repeated back-taps walk further.
          for (let i = this.shuffleHistory.length - 1; i >= 0; i--) {
            if (this.shuffleHistory[i] === index) {
              this.shuffleHistory.splice(i, 1)
              break
            }
          }
        }
      }
      this.currentIndex = index
      sessionSet(Player.STORAGE_INDEX_KEY, index)
      this.bumpSessionRev()
      await this.playMusic(this.queue[index], options)
    }
  }

  private handlePlaybackEnded() {
    this.stopProgressTimer()
    if (this.playMode === "repeat-one") {
      // A repeat counts as a completed listen, then immediately reopens the
      // same song so the next loop reports too.
      const track = this.currentMusic
      if (track) {
        scrobble.finishTrack(this.trackDurationSeconds())
        void scrobble.beginTrack(track.neteaseId, this.historySourceId, 0)
        scrobble.markPlaying(track.neteaseId)
      }
      this.player?.play()
      this.startProgressTimer()
      this.publishProgressToSession(true)
      return
    }
    // A natural finish reports the whole duration rather than the sampled
    // position, which can stop slightly short of the end.
    scrobble.finishTrack(this.trackDurationSeconds())
    const nextIndex = this.getNextIndex()
    if (nextIndex !== -1) {
      void this.playAtIndex(nextIndex, undefined, "forward")
    } else {
      this.setState("paused")
      MediaPlayer.playbackState = MediaPlayerPlaybackState.paused
      void this.clearOnlineCacheQuietly()
    }
  }

  private getNextIndex(): number {
    if (this.queue.length === 0) return -1
    if (this.playMode === "shuffle") {
      if (this.queue.length === 1) return 0
      let idx = this.currentIndex
      while (idx === this.currentIndex) {
        idx = Math.floor(Math.random() * this.queue.length)
      }
      return idx
    }
    if (this.currentIndex < this.queue.length - 1) return this.currentIndex + 1
    if (this.playMode === "repeat-all") return 0
    return -1
  }

  private getPreviousIndex(): number {
    if (this.queue.length === 0) return -1
    if (this.playMode === "shuffle") {
      // Retrace real listening history; only fall back to a fresh random pick
      // when nothing has been played yet this shuffle session.
      for (let i = this.shuffleHistory.length - 1; i >= 0; i--) {
        const candidate = this.shuffleHistory[i]
        if (candidate >= 0 && candidate < this.queue.length) return candidate
      }
      return this.getNextIndex()
    }
    if (this.currentIndex > 0) return this.currentIndex - 1
    if (this.playMode === "repeat-all") return this.queue.length - 1
    return -1
  }

  private setState(state: PlayerState) {
    this.state = state
    this.listeners.forEach((l) => l.onStateChange?.(state))
    // Reflect play/pause on out-of-app surfaces without waiting for a tick.
    this.notifyProgressObserver()
    if (state === "playing") MediaPlayer.playbackState = MediaPlayerPlaybackState.playing
    if (state === "paused") MediaPlayer.playbackState = MediaPlayerPlaybackState.paused
    if (state === "idle" || state === "error") {
      MediaPlayer.playbackState = MediaPlayerPlaybackState.stopped
    }
    if (state === "playing" || state === "loading") {
      this.refreshLeaseHeartbeat(true)
      if (state === "loading" && !this.sourceReady) {
        // currentMusic already points at the incoming track while AVPlayer may
        // still expose the previous source's time. Publish a stationary zero
        // snapshot rather than relabeling or extrapolating that stale position.
        if (this.holdsPlaybackLease() && this.currentMusic) {
          sessionSet(Player.STORAGE_PROGRESS_KEY, {
            track_id: this.currentMusic.id,
            current: 0,
            duration: this.currentMusic.duration || 0,
            playing: false,
            updatedAt: Date.now(),
          })
          this.lastProgressPublishAt = Date.now()
        }
      } else {
        this.publishProgressToSession(true)
      }
    } else if (state === "paused" || state === "idle" || state === "error") {
      this.refreshLeaseHeartbeat(false)
      // Mark remote progress as not playing so other UIs stop advancing.
      if (this.holdsPlaybackLease() && this.currentMusic) {
        const localMatches = this.sourceReady && this.sourceMusicId === this.currentMusic.id
        const current = localMatches ? this.player?.currentTime ?? 0 : 0
        let duration = localMatches ? this.player?.duration ?? 0 : 0
        if (!isFinite(duration) || duration <= 0) duration = this.currentMusic.duration || 0
        sessionSet(Player.STORAGE_PROGRESS_KEY, {
          track_id: this.currentMusic.id,
          current: isFinite(current) ? current : 0,
          duration: isFinite(duration) ? duration : 0,
          playing: false,
          updatedAt: Date.now(),
        })
        this.lastProgressPublishAt = Date.now()
      }
    }
  }

  private isTimerRunning = false

  private startProgressTimer(delayFirst = false) {
    this.stopProgressTimer()
    this.isTimerRunning = true
    const tick = () => {
      if (this.player && this.state === "playing") {
        this.listeners.forEach((l) =>
          l.onProgressChange?.(this.player!.currentTime, this.player!.duration),
        )
        this.publishProgressToSession(false)
        void this.updateNowPlayingInfo()
        this.notifyProgressObserver()
      }
      if (this.isTimerRunning) {
        this.progressTimer = setTimeout(tick, 500)
      }
    }
    if (delayFirst) {
      this.progressTimer = setTimeout(tick, 500)
    } else {
      tick()
    }
  }

  private stopProgressTimer() {
    this.isTimerRunning = false
    if (this.progressTimer !== null) {
      clearTimeout(this.progressTimer)
      this.progressTimer = null
    }
  }

  private async updateNowPlayingInfo() {
    const generation = ++this.nowPlayingGeneration
    if (this.nowPlayingDismissed) {
      try {
        MediaPlayer.nowPlayingInfo = null
        MediaPlayer.playbackState = MediaPlayerPlaybackState.stopped
      } catch {
        // ignore
      }
      return
    }
    const music = this.currentMusic
    if (!music) {
      MediaPlayer.nowPlayingInfo = null
      this.nowPlayingArtwork = null
      this.nowPlayingArtworkId = null
      return
    }

    const info: NowPlayingInfo = {
      title: music.title,
      artist: music.artist,
      albumTitle: music.album,
      playbackDuration: this.player?.duration || music.duration || 0,
      elapsedPlaybackTime: this.player?.currentTime || 0,
      playbackRate: this.state === "playing" ? 1 : 0,
    }

    // Artwork is resolved once per track (disk/network) and cached; the 500ms
// progress tick reuses the cached image instead of touching the filesystem.
    if (this.nowPlayingArtworkId !== music.id) {
      await this.resolveNowPlayingArtwork(music)
    }
    if (this.nowPlayingArtworkId === music.id && this.nowPlayingArtwork) {
      info.artwork = this.nowPlayingArtwork
    }

    // Bail if track or transport state changed while artwork was resolving.
    if (generation !== this.nowPlayingGeneration || this.currentMusic?.id !== music.id) return

    MediaPlayer.nowPlayingInfo = info
    // Keep in sync with setupMediaPlayerCommands — Lock Screen swipe-away needs stop.
    this.applyRemoteCommands()
  }

  /** Commands exposed to Lock Screen / Control Center / headphones. */
  private applyRemoteCommands(): void {
    MediaPlayer.setAvailableCommands([
      "play",
      "pause",
      "stop",
      "togglePausePlay",
      "nextTrack",
      "previousTrack",
      "changePlaybackPosition",
      "seekForward",
      "seekBackward",
    ])
  }

  private async resolveNowPlayingArtwork(music: Track): Promise<void> {
    try {
      // Prefer a local cover file so Lock Screen / Control Center can show artwork offline.
      let coverPath = fileManager.getCoverPath(music.id)
      if (!(await FileManager.exists(coverPath))) {
        const widgetPath = await fileManager.ensureWidgetCover(music.id, music.coverUrl)
        if (widgetPath) coverPath = widgetPath
      }
      let artwork: UIImage | null = null
      if (coverPath && (await FileManager.exists(coverPath))) {
        artwork = UIImage.fromFile(coverPath)
      } else if (music.coverUrl) {
        artwork = await UIImage.fromURL(music.coverUrl)
      }
      // Only commit if the track hasn't changed while we were loading.
      if (this.currentMusic?.id === music.id) {
        this.nowPlayingArtwork = artwork
        this.nowPlayingArtworkId = music.id
      }
    } catch {
      // artwork is optional; keep title/artist even if cover fails
      if (this.currentMusic?.id === music.id) {
        this.nowPlayingArtwork = null
        this.nowPlayingArtworkId = music.id
      }
    }
  }

  private async saveNowPlayingToStorage() {
    if (this.nowPlayingDismissed) {
      this.snapshotGeneration += 1
      sessionRemove(Player.STORAGE_NOW_PLAYING_KEY)
      this.bumpSessionRev()
      this.reloadWidgets()
      return
    }
    const music = this.currentMusic
    if (!music) {
      this.snapshotGeneration += 1
      sessionRemove(Player.STORAGE_NOW_PLAYING_KEY)
      this.bumpSessionRev()
      this.reloadWidgets()
      return
    }

    // Fast path publishes immediately with whatever local cover exists (no network)
    // and returns the cover path it used. Capture its exact generation so a later
    // pause/skip cannot be overwritten by this older background cover task.
    const snapshotGeneration = this.snapshotGeneration + 1
    const fastCoverPath = await this.publishNowPlayingFast(music)
    if (snapshotGeneration !== this.snapshotGeneration) return

    let coverPath = ""
    try {
      // Home Screen widgets can only reliably read App Group paths.
      coverPath = await fileManager.ensureWidgetCover(music.id, music.coverUrl)
      if (coverPath && !(await FileManager.exists(coverPath))) coverPath = ""
    } catch {
      coverPath = ""
    }

    // Bail if the track/state changed while the cover was downloading.
    if (
      this.currentMusic?.id !== music.id ||
      snapshotGeneration !== this.snapshotGeneration
    ) return

    // The fast path already wrote + reloaded. Only re-publish (and reload again)
// when the background cover download produced a different path.
    if (coverPath === fastCoverPath) return

    const loops = this.playMode === "repeat-all" || this.playMode === "shuffle"
    sessionSet(Player.STORAGE_NOW_PLAYING_KEY, {
      track_id: music.id || "",
      title: music.title || "未知歌曲",
      artist: music.artist || "未知艺人",
      album: music.album || "",
      cover_url: music.coverUrl ?? "",
      cover_path: coverPath,
      is_playing: this.state === "playing" || this.state === "loading",
      can_prev: loops || this.currentIndex > 0,
      can_next: loops || this.currentIndex < this.queue.length - 1,
      play_mode: this.playMode,
      is_vip: isVipTrack(music),
    })
    this.bumpSessionRev()
    this.reloadWidgets()
  }

  private reloadWidgets() {
    // reloadAll already refreshes user-configured widgets; a single call avoids
// double timeline reloads on every now-playing update.
    try {
      Widget.reloadAll()
    } catch {
      // ignore
    }
  }

  private setupMediaPlayerCommands() {
    this.applyRemoteCommands()
    MediaPlayer.commandHandler = (command: MediaPlayerRemoteCommand, event?: MediaPlayerRemoteCommandEvent) => {
      switch (command) {
        case "play":
          // After swipe-dismiss, ignore stale play until user starts in-app
          // (or re-enables via a fresh play() which clears the flag).
          if (this.nowPlayingDismissed && !this.currentMusic) break
          this.nowPlayingDismissed = false
          void this.play()
          break
        case "pause":
          void this.pause()
          break
        case "stop":
          // Lock Screen card swipe-away / Control Center stop.
          this.stop()
          break
        case "togglePausePlay":
          if (this.state === "playing" || this.state === "loading") void this.pause()
          else if (!this.nowPlayingDismissed) void this.play()
          break
        case "nextTrack":
          void this.next()
          break
        case "previousTrack":
          void this.previous()
          break
        case "changePlaybackPosition": {
          const pos = (event as MediaPlayerChangePlaybackPositionCommandEvent | undefined)
            ?.positionTime
          if (typeof pos === "number" && isFinite(pos) && pos >= 0) {
            this.seek(pos)
          }
          break
        }
        case "seekForward":
          this.seek(this.getCurrentTime() + 15)
          break
        case "seekBackward":
          this.seek(Math.max(0, this.getCurrentTime() - 15))
          break
      }
    }
  }
}

export const player = new Player()

function friendlyPlaybackError(error: unknown): string {
  const raw = String(error ?? "")
  const lower = raw.toLowerCase()
  if (
    raw.includes("需要登录") ||
    raw.includes("未登录") ||
    raw.includes("登录") ||
    lower.includes("login") ||
    raw.includes("code 301")
  ) {
    return "需要登录后才能播放"
  }
  if (raw.includes("VIP") || lower.includes("vip") || raw.includes("会员")) {
    return "需要会员权限，无法播放"
  }
  if (raw.includes("版权") || lower.includes("copyright") || raw.includes("无版权")) {
    return "因版权限制无法播放"
  }
  if (raw.includes("登录") || lower.includes("login") || raw.includes("cookie")) {
    return "登录状态失效，请重新登录后重试"
  }
  if (raw.includes("没有可用播放地址") || raw.includes("无法播放")) {
    return raw.replace(/^Error:\s*/, "").replace(/^NeteaseAPIError:\s*/, "")
  }
  if (raw.includes("网络") || lower.includes("network") || lower.includes("timeout")) {
    return "网络异常，播放失败"
  }
  const cleaned = raw.replace(/^Error:\s*/, "").replace(/^NeteaseAPIError:\s*/, "").trim()
  return cleaned || "播放失败"
}
