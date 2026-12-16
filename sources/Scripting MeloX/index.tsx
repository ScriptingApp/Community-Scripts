import { Navigation, Script } from "scripting"
import { bootstrapMeloX } from "./class/app_bootstrap"
import { player } from "./class/player"
import { HomePage } from "./page/index"

async function main() {
  // Keep the listener for the whole resident instance. The root presentation
  // remains pending while minimized and is restored by Scripting; presenting a
  // second HomePage here would stack duplicate roots.
  const removeResumeListener = Script.onResume(() => {})
  try {
    await bootstrapMeloX({ reloadWidgets: true })
    await Navigation.present({
      element: <HomePage />,
      modalPresentationStyle: "overFullScreen",
    })
    // If audio is still playing when the UI is dismissed, keep the runtime
    // (and AVPlayer) alive in the background via minimize instead of exiting —
    // Script.exit() would tear down the player and stop playback. The persistent
    // onResume listener above keeps re-triggers attached to this live instance.
    const st = player.getState()
    if ((st === "playing" || st === "loading") && Script.supportsMinimization()) {
      Script.minimize()
    } else {
      removeResumeListener()
      Script.exit()
    }
  } catch (e) {
    removeResumeListener()
    console.present().then(Script.exit)
    console.error(e)
  }
}

main()
