import {
  Script,
  createContext,
  useContext,
  useEffect,
  useObservable,
} from "scripting"
import { PlayMode, PlayerState, player } from "./player"
import { startLyricsActivityIfPlaying } from "./lyrics_activity"
import { Track } from "./models"
import { isAuthError, promptReloginIfNeeded } from "./netease/auth"
import { LyricLine } from "./netease/types"
import { sessionGet } from "./session_store"

type PlayerStateData = {
  state: PlayerState
  currentMusic: Track | null
  queue: Track[]
  isPlaying: boolean
  playMode: PlayMode
  currentIndex: number
  lyrics: LyricLine[]
  /** Monotonic bump so consumers re-render even when object fields look similar. */
  revision: number
}

type PlayerProgressData = {
  currentTime: number
  duration: number
}

const PlayerStateContext = createContext<PlayerStateData>()
const PlayerProgressContext = createContext<PlayerProgressData>()

type NowPlayingSnap = {
  is_playing?: boolean
  track_id?: string
  title?: string
  artist?: string
  cover_url?: string
  play_mode?: PlayMode
}

function readNowPlayingSnap(): NowPlayingSnap | null {
  return sessionGet<NowPlayingSnap>("melox_now_playing")
}

function uiSignature(): string {
  const music = player.getCurrentMusic()
  const np = readNowPlayingSnap()
  const st = player.getState()
  const leasePlaying = !!sessionGet<{ playing?: boolean }>("melox_playback_lease")?.playing
  return [
    music?.id || np?.track_id || "",
    music?.title || np?.title || "",
    st,
    player.getPlayMode(),
    String(player.getCurrentIndex()),
    np?.is_playing ? "1" : "0",
    leasePlaying ? "1" : "0",
    String(player.getQueue().length),
  ].join("|")
}

function readPlayerSnapshot(revision: number): PlayerStateData {
  const playerState = player.getState()
  const np = readNowPlayingSnap()
  const lease = sessionGet<{ playing?: boolean; owner?: string }>("melox_playback_lease")

  // Remote playing: shared now-playing or lease says playing, while local
  // AVPlayer is not the audio owner (yielded / never started).
  const remotePlaying =
    (playerState !== "playing" && playerState !== "loading") &&
    (!!np?.is_playing || !!lease?.playing)

  const isPlaying =
    playerState === "playing" || playerState === "loading" || remotePlaying

  let currentMusic = player.getCurrentMusic()
  if (!currentMusic && np?.track_id && np.title) {
    currentMusic = {
      id: np.track_id,
      neteaseId: Number(String(np.track_id).replace(/^netease:/, "")) || 0,
      title: np.title,
      artist: np.artist || "未知艺人",
      album: "",
      duration: 0,
      coverUrl: np.cover_url,
      isDownloaded: false,
      addedAt: 0,
      playCount: 0,
      isFavorite: false,
      provider: "netease",
    }
  }

  return {
    state: playerState,
    currentMusic,
    queue: player.getQueue(),
    isPlaying,
    playMode: player.getPlayMode() || np?.play_mode || "sequential",
    currentIndex: player.getCurrentIndex(),
    lyrics: player.getLyrics(),
    revision,
  }
}

export function PlayerStateProvider({ children }: { children: JSX.Element }) {
  const revision = useObservable(0)

  useEffect(() => {
    const bump = () => revision.setValue(revision.value + 1)
    let disposed = false
    let pollTimer: number | null = null
    let lastSig = ""

    const syncOnce = (reason: string) => {
      try {
        player.hydrateFromStorage()
        player.syncPlaybackLease()
        void reason
      } catch {
        // best-effort
      }
      const sig = uiSignature()
      if (sig !== lastSig) {
        lastSig = sig
        bump()
      } else {
        // Still bump occasionally is wasteful; only bump on first paint.
      }
    }

    // Immediate pull before first consumer paint.
    try {
      player.hydrateFromStorage()
      player.syncPlaybackLease()
    } catch {
      // ignore
    }
    lastSig = uiSignature()
    bump()
    // Music may already be playing when this UI mounts (resumed from Home tab
    // or a widget); grab the foreground opportunity to start the activity.
    startLyricsActivityIfPlaying()

    let lastErrorAt = 0
    const unsubscribe = player.on({
      onStateChange: () => {
        bump()
        // This provider only lives inside foreground UI, which is the only
        // context ActivityKit allows a Live Activity to be started from.
        startLyricsActivityIfPlaying()
      },
      onMusicChange: bump,
      onQueueChange: bump,
      onPlayModeChange: bump,
      onLyricsChange: bump,
      onError: (message) => {
        const now = Date.now()
        if (now - lastErrorAt < 1200) return
        lastErrorAt = now
        if (isAuthError(message)) {
          void promptReloginIfNeeded(
            message,
            `${message}\n\n登录后可继续播放需会员/账号权限的曲目。`,
          )
          return
        }
        void Dialog.alert({
          title: "播放失败",
          message,
        })
      },
    })

    const removeResume = Script.onResume(() => {
      syncOnce("resume")
      bump()
      // Returning to the foreground is the reliable window for starting a Live
      // Activity — playback may have begun from the widget or Lock Screen while
      // the app was backgrounded, where ActivityKit refuses to start one.
      startLyricsActivityIfPlaying()
    })

    // Aggressive poll against App Group session bus. Home and script-run never
    // share memory; file bus is the only reliable channel.
    const poll = () => {
      if (disposed) return
      try {
        player.hydrateFromStorage()
        player.syncPlaybackLease()
        const sig = uiSignature()
        if (sig !== lastSig) {
          lastSig = sig
          bump()
        }
      } catch {
        // ignore one bad tick
      }
      pollTimer = setTimeout(poll, 600)
    }
    pollTimer = setTimeout(poll, 250)

    return () => {
      disposed = true
      unsubscribe()
      removeResume()
      if (pollTimer != null) clearTimeout(pollTimer)
    }
  }, [])

  const snapshot = readPlayerSnapshot(revision.value)
  return <PlayerStateContext.Provider value={snapshot}>{children}</PlayerStateContext.Provider>
}

export function PlayerProgressProvider({ children }: { children: JSX.Element }) {
  const currentTime = useObservable(0)
  const duration = useObservable(0)

  useEffect(() => {
    let disposed = false
    let pollTimer: number | null = null

    const apply = (current: number, dur: number) => {
      const c = isFinite(current) ? Math.max(0, current) : 0
      currentTime.setValue(c)
      if (isFinite(dur) && dur > 0) {
        duration.setValue(dur)
      } else if (duration.value <= 0 && c > 0) {
        // Keep slider max ahead of position so value is not clamped to 0.
        duration.setValue(Math.max(c + 30, 30))
      }
    }

    const sample = () => {
      const st = player.getState()
      const currentTrackId = player.getCurrentMusic()?.id || ""
      const remote = player.readRemoteProgress()
      const matchingRemote = remote && remote.trackId === currentTrackId ? remote : null
      const localMatches = player.getLocalProgressTrackId() === currentTrackId
      const localActive = (st === "playing" || st === "loading") && localMatches

      // Progress is track-scoped. During a source swap AVPlayer and shared files
      // may still expose the previous track's position; never apply that value to
      // the newly mounted lyrics view.
      if (matchingRemote && matchingRemote.playing && !localActive) {
        apply(matchingRemote.current, matchingRemote.duration)
        return
      }
      if (localActive) {
        const localDur = player.getDuration()
        apply(
          player.getCurrentTime(),
          localDur > 0 ? localDur : matchingRemote?.duration || 0,
        )
        return
      }
      if (matchingRemote) {
        apply(matchingRemote.current, matchingRemote.duration)
        return
      }
      apply(0, player.getCurrentMusic()?.duration ?? 0)
    }

    sample()

    const unsubscribe = player.on({
      onMusicChange: (next) => {
        currentTime.setValue(0)
        duration.setValue(next?.duration ?? 0)
        // Remote may already have progress for this track — sample after hydrate.
        sample()
      },
      onProgressChange: (current, dur) => {
        apply(current, dur)
      },
      onStateChange: () => {
        sample()
      },
    })

    // Smooth remote progress: wall-clock drift between ~1s file publishes.
    const poll = () => {
      if (disposed) return
      try {
        sample()
      } catch {
        // ignore
      }
      pollTimer = setTimeout(poll, 250)
    }
    pollTimer = setTimeout(poll, 250)

    return () => {
      disposed = true
      unsubscribe()
      if (pollTimer != null) clearTimeout(pollTimer)
    }
  }, [])

  return (
    <PlayerProgressContext.Provider
      value={{ currentTime: currentTime.value, duration: duration.value }}
    >
      {children}
    </PlayerProgressContext.Provider>
  )
}

export function usePlayerState(): PlayerStateData {
  return useContext(PlayerStateContext)
}

export function usePlayerProgress(): PlayerProgressData {
  return useContext(PlayerProgressContext)
}
