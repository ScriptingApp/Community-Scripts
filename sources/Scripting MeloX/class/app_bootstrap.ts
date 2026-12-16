import { Path, Widget } from "scripting"
import { authStore } from "./auth_store"
import { database } from "./database"
import { downloadManager } from "./download_manager"
import { fileManager } from "./file_manager"
import { installLyricsActivity } from "./lyrics_activity"
import { player } from "./player"

export type BootstrapOptions = {
  /** Home Screen builds often enough that a forced widget reload is optional. */
  reloadWidgets?: boolean
}

async function ensureSessionBusDir(): Promise<void> {
  try {
    const dir = Path.join(
      FileManager.appGroupDocumentsDirectory,
      "Scripting MeloX",
      "session-bus",
    )
    await FileManager.createDirectory(dir, true)
  } catch {
    // best-effort — session_store still retries on write
  }
}

/**
 * Single init path for run entry (`index`) and Home tab (`home_screen_default_ui`).
 * All underlying inits are path-aware / promise-idempotent.
 */
export async function bootstrapMeloX(options: BootstrapOptions = {}): Promise<void> {
  await fileManager.init()
  await ensureSessionBusDir()
  await database.init()
  await authStore.syncMirror()
  await player.init()
  await downloadManager.init()
  // Lock Screen lyrics follow playback; the controller itself no-ops while the
  // feature is disabled in settings.
  installLyricsActivity()

  if (options.reloadWidgets === false) return
  try {
    Widget.reloadAll()
  } catch {
    // Widget reload is best-effort outside the widget extension.
  }
}
