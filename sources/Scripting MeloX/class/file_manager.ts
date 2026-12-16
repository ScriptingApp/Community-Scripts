import { Path, fetch } from "scripting"
import { settings } from "./settings"

class MeloXFileManager {
  private readyPath: string | null = null
  private initPromise: Promise<void> | null = null
  private initPromisePath: string | null = null

  private get rootPath(): string {
    return settings.getBasePath()
  }

  private get audioDir(): string {
    return Path.join(this.rootPath, "audio")
  }

  private get coverDir(): string {
    return Path.join(this.rootPath, "cover")
  }

  /** Widget-accessible cover cache — always App Group, never iCloud-only. */
  private get widgetCoverDir(): string {
    return Path.join(FileManager.appGroupDocumentsDirectory, "Scripting MeloX", "widget-cover")
  }

  /** Ephemeral online stream cache — never treated as downloaded library media. */
  private get streamCacheDir(): string {
    return Path.join(FileManager.temporaryDirectory, "melox-stream")
  }

  async init(): Promise<void> {
    const rootPath = this.rootPath
    if (this.readyPath === rootPath) return
    if (this.initPromise) {
      if (this.initPromisePath === rootPath) return this.initPromise
      await this.initPromise
      return this.init()
    }

    this.initPromisePath = rootPath
    this.initPromise = (async () => {
      await FileManager.createDirectory(rootPath, true)
      await FileManager.createDirectory(Path.join(rootPath, "audio"), true)
      await FileManager.createDirectory(Path.join(rootPath, "cover"), true)
      await FileManager.createDirectory(this.widgetCoverDir, true)
      await FileManager.createDirectory(this.streamCacheDir, true)
      this.readyPath = rootPath
    })()

    try {
      await this.initPromise
    } finally {
      this.initPromise = null
      this.initPromisePath = null
    }
  }

  getAudioPath(id: string, ext = "mp3"): string {
    const safe = id.replace(/[^a-zA-Z0-9._-]/g, "_")
    return Path.join(this.audioDir, `${safe}.${ext}`)
  }

  getCoverPath(id: string): string {
    const safe = id.replace(/[^a-zA-Z0-9._-]/g, "_")
    return Path.join(this.coverDir, `${safe}.jpg`)
  }

  getWidgetCoverPath(id: string): string {
    const safe = id.replace(/[^a-zA-Z0-9._-]/g, "_")
    return Path.join(this.widgetCoverDir, `${safe}.jpg`)
  }

  /**
   * Fast local-only lookup for widget art. Never downloads.
   * Prefers App Group widget-cover; mirrors from library cover when needed.
   */
  async findLocalWidgetCover(id: string): Promise<string> {
    if (!id) return ""
    try {
      await FileManager.createDirectory(this.widgetCoverDir, true)
    } catch {
      // ignore
    }

    const widgetPath = this.getWidgetCoverPath(id)
    if (await FileManager.exists(widgetPath)) return widgetPath

    const libraryPath = this.getCoverPath(id)
    if (!(await FileManager.exists(libraryPath))) return ""

    try {
      try {
        await FileManager.copyFile(libraryPath, widgetPath)
      } catch {
        const bytes = await FileManager.readAsBytes(libraryPath)
        await FileManager.writeAsBytes(widgetPath, bytes)
      }
      if (await FileManager.exists(widgetPath)) return widgetPath
    } catch {
      // ignore
    }
    return ""
  }

  async findAudioPath(id: string): Promise<string | null> {
    for (const ext of ["mp3", "flac", "m4a", "aac", "wav", "ogg"]) {
      const path = this.getAudioPath(id, ext)
      if (await FileManager.exists(path)) return path
    }
    return null
  }

  async audioExists(id: string): Promise<boolean> {
    return (await this.findAudioPath(id)) !== null
  }

  async saveAudio(id: string, data: Uint8Array, ext = "mp3"): Promise<string> {
    const path = this.getAudioPath(id, ext)
    await FileManager.writeAsBytes(path, data)
    return path
  }

  /**
   * Streaming download target helpers. Instead of buffering an entire track in
   * memory, callers append chunks directly to disk. `beginAudioWrite` clears any
   * stale partial file so appends start fresh.
   */
  async beginAudioWrite(id: string, ext = "mp3"): Promise<string> {
    const path = this.getAudioPath(id, ext)
    if (await FileManager.exists(path)) {
      try {
        await FileManager.remove(path)
      } catch {
        // best-effort; appendData still overwrites via fresh file if possible
      }
    }
    return path
  }

  async appendAudioChunk(path: string, bytes: Uint8Array): Promise<void> {
    const data = Data.fromUint8Array(bytes)
    // A null Data means the chunk was dropped: silently returning would leave a
    // truncated file that audioExists() later reports as a complete download.
    // Throw so the caller aborts and cleans up the partial file.
    if (!data) throw new Error("Failed to convert audio chunk to Data")
    await FileManager.appendData(path, data)
  }

  async removeAudioAtPath(path: string): Promise<void> {
    try {
      if (await FileManager.exists(path)) await FileManager.remove(path)
    } catch {
      // ignore
    }
  }

  /**
   * Download cover bytes. Prefer UIImage (handles more CDNs/redirects than raw fetch),
   * then fall back to fetch + writeAsBytes.
   */
  private async downloadCoverBytes(url: string): Promise<Uint8Array | null> {
    try {
      const image = await UIImage.fromURL(url)
      if (image) {
        // Prefer a modest thumbnail for widget-sized art to keep App Group light.
        const thumb =
          image.preparingThumbnail({ width: 400, height: 400 }) ?? image
        const data = thumb.toJPEGData(0.9)
        const bytes = data?.toUint8Array()
        if (bytes && bytes.length > 0) return bytes
      }
    } catch {
      // fall through to fetch
    }

    try {
      const response = await fetch(url)
      if (!response.ok) return null
      const data = await response.data()
      return data.toUint8Array()
    } catch {
      return null
    }
  }

  async saveCoverFromUrl(id: string, url?: string): Promise<string | null> {
    if (!url) return null
    try {
      const bytes = await this.downloadCoverBytes(url)
      if (!bytes) return null

      await this.init()
      const path = this.getCoverPath(id)
      await FileManager.writeAsBytes(path, bytes)

      // Mirror into App Group so Home Screen widgets can always read it.
      try {
        await FileManager.createDirectory(this.widgetCoverDir, true)
        await FileManager.writeAsBytes(this.getWidgetCoverPath(id), bytes)
      } catch {
        // best-effort for widgets
      }
      return path
    } catch {
      return null
    }
  }

  async ensureWidgetCover(id: string, url?: string): Promise<string> {
    if (!id) return ""

    try {
      await FileManager.createDirectory(this.widgetCoverDir, true)
    } catch {
      // ignore
    }

    const widgetPath = this.getWidgetCoverPath(id)
    if (await FileManager.exists(widgetPath)) return widgetPath

    const libraryPath = this.getCoverPath(id)
    if (await FileManager.exists(libraryPath)) {
      try {
        // Prefer copy; fall back to re-read/write if copy fails across volumes.
        try {
          await FileManager.copyFile(libraryPath, widgetPath)
        } catch {
          const bytes = await FileManager.readAsBytes(libraryPath)
          await FileManager.writeAsBytes(widgetPath, bytes)
        }
        if (await FileManager.exists(widgetPath)) return widgetPath
      } catch {
        // fall through to download
      }
    }

    if (url) {
      // Write directly to widget path first so widgets never wait on library path.
      try {
        const bytes = await this.downloadCoverBytes(url)
        if (bytes) {
          await FileManager.writeAsBytes(widgetPath, bytes)
          // Also keep a library copy when base path is available.
          try {
            await this.init()
            await FileManager.writeAsBytes(this.getCoverPath(id), bytes)
          } catch {
            // library mirror is optional
          }
          if (await FileManager.exists(widgetPath)) return widgetPath
        }
      } catch {
        // ignore and try legacy path
      }
      await this.saveCoverFromUrl(id, url)
      if (await FileManager.exists(widgetPath)) return widgetPath
    }

    // Never return iCloud/private library paths — Home Screen widgets cannot read them.
    return ""
  }

  async removeTrackFiles(id: string): Promise<void> {
    const audio = await this.findAudioPath(id)
    if (audio) await FileManager.remove(audio)
    const cover = this.getCoverPath(id)
    if (await FileManager.exists(cover)) await FileManager.remove(cover)
  }

  /**
   * Delete every downloaded audio file (and its cached cover). Returns freed
   * bytes. Online stream cache is untouched — use clearOnlinePlaybackCache for that.
   */
  async clearAllDownloads(): Promise<number> {
    let freed = 0
    freed += await this.removeDirectoryContents(this.audioDir)
    freed += await this.removeDirectoryContents(this.coverDir)
    // Recreate dirs so subsequent downloads still have a target.
    await FileManager.createDirectory(this.audioDir, true)
    await FileManager.createDirectory(this.coverDir, true)
    return freed
  }

  async getStorageSize(): Promise<number> {
    const sizes = await Promise.all(
      [this.audioDir, this.coverDir].map((dir) => this.directorySize(dir)),
    )
    return sizes.reduce((a, b) => a + b, 0)
  }

  async getOnlineCacheSize(): Promise<number> {
    return (await this.directorySize(this.streamCacheDir)) + (await this.temporaryMediaSize())
  }

  /**
   * Remove online playback leftovers (our stream dir + temporary media files).
   * Downloaded library audio is never touched.
   */
  async clearOnlinePlaybackCache(): Promise<number> {
    let freed = 0
    freed += await this.removeDirectoryContents(this.streamCacheDir)
    freed += await this.clearTemporaryMediaFiles()
    // Recreate stream dir for subsequent online plays.
    await FileManager.createDirectory(this.streamCacheDir, true)
    return freed
  }

  private async directorySize(dir: string): Promise<number> {
    if (!(await FileManager.exists(dir))) return 0
    try {
      const files = await FileManager.readDirectory(dir, true)
      // Stat all entries concurrently instead of serially — a library with
// hundreds of tracks would otherwise block the Settings page noticeably.
      const sizes = await Promise.all(
        files.map(async (file) => {
          const path = Path.join(dir, file)
          try {
            if (await FileManager.isFile(path)) {
              const stat = await FileManager.stat(path)
              return stat.size || 0
            }
          } catch {
            // ignore unreadable entries
          }
          return 0
        }),
      )
      return sizes.reduce((a, b) => a + b, 0)
    } catch {
      return 0
    }
  }

  private async removeDirectoryContents(dir: string): Promise<number> {
    if (!(await FileManager.exists(dir))) return 0
    let freed = 0
    try {
      const entries = await FileManager.readDirectory(dir)
      for (const entry of entries) {
        const path = Path.join(dir, entry)
        try {
          if (await FileManager.isFile(path)) {
            const stat = await FileManager.stat(path)
            freed += stat.size || 0
          }
          await FileManager.remove(path)
        } catch {
          // keep going
        }
      }
    } catch {
      // ignore
    }
    return freed
  }

  private isMediaFileName(name: string): boolean {
    return /\.(mp3|m4a|aac|flac|wav|ogg|mp4|caf|mov|tmp|part)$/i.test(name)
  }

  private async temporaryMediaSize(): Promise<number> {
    const tmp = FileManager.temporaryDirectory
    if (!(await FileManager.exists(tmp))) return 0
    let total = 0
    try {
      const entries = await FileManager.readDirectory(tmp)
      for (const entry of entries) {
        if (entry === "melox-stream") continue
        const path = Path.join(tmp, entry)
        if (!(await FileManager.isFile(path))) continue
        if (!this.isMediaFileName(entry)) continue
        const stat = await FileManager.stat(path)
        total += stat.size || 0
      }
    } catch {
      // ignore
    }
    return total
  }

  private async clearTemporaryMediaFiles(): Promise<number> {
    const tmp = FileManager.temporaryDirectory
    if (!(await FileManager.exists(tmp))) return 0
    let freed = 0
    try {
      const entries = await FileManager.readDirectory(tmp)
      for (const entry of entries) {
        if (entry === "melox-stream") continue
        const path = Path.join(tmp, entry)
        try {
          if (!(await FileManager.isFile(path))) continue
          if (!this.isMediaFileName(entry)) continue
          const stat = await FileManager.stat(path)
          freed += stat.size || 0
          await FileManager.remove(path)
        } catch {
          // keep going
        }
      }
    } catch {
      // ignore
    }
    return freed
  }
}

export const fileManager = new MeloXFileManager()
