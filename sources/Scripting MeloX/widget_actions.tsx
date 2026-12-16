import { AppIntentManager, AppIntentProtocol, Widget } from "scripting"

// Lightweight intent registrations used by Home Screen widgets.
// Keep this file free of player/netease/page static imports.

type Player = typeof import("./class/player").player

function reloadWidgetsNow() {
  try {
    Widget.reloadUserWidgets()
  } catch {
    // ignore
  }
  try {
    Widget.reloadAll()
  } catch {
    // ignore
  }
}

async function withPlayer(action: (player: Player) => Promise<void>) {
  const [{ authStore }, { player }] = await Promise.all([
    import("./class/auth_store"),
    import("./class/player"),
  ])
  await authStore.syncMirror()
  await player.init()
  // Widget intents run in yet another short-lived runtime; align session first.
  try {
    player.hydrateFromStorage()
  } catch {
    // best-effort
  }
  await action(player)
  reloadWidgetsNow()
}

/**
 * WidgetKit commonly applies timeline reloads only after AppIntent.perform ends.
 * For skip actions we:
 * 1) pick the target index once (important for shuffle)
 * 2) optimistic-publish title + local cover
 * 3) start playback without waiting for remote URL resolve
 * 4) reload widgets before perform returns
 */
export const TogglePlaybackIntent = AppIntentManager.register({
  name: "MeloXTogglePlaybackIntent",
  protocol: AppIntentProtocol.AudioPlaybackIntent,
  perform: async (_params: undefined) => {
    await withPlayer(async (player) => {
      if (player.getState() === "playing") {
        await player.pause()
      } else {
        const current = player.getCurrentMusic()
        if (current) await player.publishNowPlayingFast(current, true)
        await player.play()
      }
    })
  },
})

export const PreviousTrackIntent = AppIntentManager.register({
  name: "MeloXPreviousTrackIntent",
  protocol: AppIntentProtocol.AudioPlaybackIntent,
  perform: async (_params: undefined) => {
    await withPlayer(async (player) => {
      const target = player.peekPrevious()
      if (!target) return

      if (target.seekToStart) {
        player.seek(0)
        await player.publishNowPlayingFast(target.track, true)
        return
      }

      await player.publishNowPlayingFast(target.track, true, target.index)
      reloadWidgetsNow()
      // Intent runtimes may be torn down as soon as perform returns; wait until
      // source resolution has either committed to AVPlayer or failed.
      await player.previous({ waitForSource: true, index: target.index })
    })
  },
})

export const NextTrackIntent = AppIntentManager.register({
  name: "MeloXNextTrackIntent",
  protocol: AppIntentProtocol.AudioPlaybackIntent,
  perform: async (_params: undefined) => {
    await withPlayer(async (player) => {
      const target = player.peekNext()
      if (!target) return

      await player.publishNowPlayingFast(target.track, true, target.index)
      reloadWidgetsNow()
      // Do not leave source resolution in an unowned background Promise.
      await player.next({ waitForSource: true, index: target.index })
    })
  },
})

export const CyclePlayModeIntent = AppIntentManager.register({
  name: "MeloXCyclePlayModeIntent",
  protocol: AppIntentProtocol.AudioPlaybackIntent,
  perform: async (_params: undefined) => {
    await withPlayer(async (player) => {
      const { nextPlayMode } = await import("./class/play_mode")
      player.setPlayMode(nextPlayMode(player.getPlayMode()))
    })
  },
})
