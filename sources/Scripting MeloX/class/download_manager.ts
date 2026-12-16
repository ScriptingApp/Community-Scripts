import { fetch, AbortController } from "scripting"
import { database } from "./database"
import { fileManager } from "./file_manager"
import { Track, trackFromNetease } from "./models"
import { neteaseAPI } from "./netease/api"
import { NeteaseSong } from "./netease/types"

type ProgressCb = (progress: number, status: "downloading" | "completed" | "failed" | "cancelled") => void

// Only extensions that fileManager.findAudioPath knows how to resolve. Some
// sources report a bitrate ("128000") or a codec label instead of a real file
// extension; those must fall back to mp3 or the file becomes unplayable locally.
const AUDIO_EXTENSIONS = ["mp3", "flac", "m4a", "aac", "wav", "ogg"]

function normalizeAudioExt(format: string | undefined): string {
  const ext = (format || "").replace(/[^a-z0-9]/gi, "").toLowerCase()
  return AUDIO_EXTENSIONS.includes(ext) ? ext : "mp3"
}

class DownloadManager {
  private tasks = new Map<string, AbortController>()
  private callbacks = new Map<string, ProgressCb>()

  async init(): Promise<void> {
    await fileManager.init()
    await database.init()
  }

  onProgress(musicId: string, cb: ProgressCb): () => void {
    this.callbacks.set(musicId, cb)
    return () => this.callbacks.delete(musicId)
  }

  private emit(musicId: string, progress: number, status: "downloading" | "completed" | "failed" | "cancelled") {
    this.callbacks.get(musicId)?.(progress, status)
  }

  async isDownloaded(id: string): Promise<boolean> {
    return fileManager.audioExists(id)
  }

  async downloadSong(song: NeteaseSong): Promise<void> {
    const track = trackFromNetease(song)
    await this.downloadTrack(track)
  }

  async downloadTrack(track: Track): Promise<void> {
    if (this.tasks.has(track.id)) return
    if (await fileManager.audioExists(track.id)) {
      await database.upsertTrack({ ...track, isDownloaded: true })
      return
    }

    const taskId = await database.createDownloadTask(track.id)
    const abort = new AbortController()
    this.tasks.set(track.id, abort)
    // Hoisted so both the stream-error and outer (incl. abort) catch can wipe a
// half-written file — otherwise audioExists() later reports it as downloaded.
    let audioPath: string | undefined

    try {
      await database.upsertTrack(track)
      await database.updateDownloadTask(taskId, "downloading", 0)
      this.emit(track.id, 0, "downloading")

      const source = await neteaseAPI.downloadSource(track.neteaseId)
      const response = await fetch(source.url, { signal: abort.signal })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const contentLength = parseInt(response.headers.get("content-length") || "0", 10)
      const ext = normalizeAudioExt(source.format)
      // Stream chunks straight to disk instead of buffering the whole track in
      // memory (a FLAC could otherwise hold 30-50MB twice).
      audioPath = await fileManager.beginAudioWrite(track.id, ext)
      let downloaded = 0
      const reader = response.body!.getReader()

      // Throttle DB writes / UI emits: a write per network chunk would issue
      // hundreds of synchronous SQLite writes and re-renders per track.
      let lastReportAt = 0
      let lastReportedProgress = 0
      const PROGRESS_INTERVAL_MS = 400
      const PROGRESS_STEP = 0.02

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (!value) continue
        const bytes =
          value instanceof Uint8Array
            ? value
            : typeof (value as any).toUint8Array === "function"
              ? (value as any).toUint8Array()
              : new Uint8Array(value as ArrayLike<number>)
        if (!bytes || bytes.length === 0) continue
        await fileManager.appendAudioChunk(audioPath, bytes)
        downloaded += bytes.length
        const now = Date.now()
        if (contentLength > 0) {
          const ratio = downloaded / contentLength
          if (
            now - lastReportAt >= PROGRESS_INTERVAL_MS ||
            ratio - lastReportedProgress >= PROGRESS_STEP
          ) {
            lastReportAt = now
            lastReportedProgress = ratio
            await database.updateDownloadTask(taskId, "downloading", ratio * 100)
            this.emit(track.id, ratio, "downloading")
          }
        } else if (now - lastReportAt >= PROGRESS_INTERVAL_MS) {
          // No Content-Length header (common for NetEase anonymous sources): we
          // can't compute a ratio, but still emit a throttled indeterminate
          // heartbeat (-1) so the UI shows "downloading" instead of a frozen 0%.
          lastReportAt = now
          await database.updateDownloadTask(taskId, "downloading", -1)
          this.emit(track.id, -1, "downloading")
        }
      }

      await fileManager.saveCoverFromUrl(track.id, track.coverUrl)
      await database.markDownloaded(track.id, downloaded, source.url)
      await database.updateDownloadTask(taskId, "completed", 100)
      this.emit(track.id, 1, "completed")
    } catch (error) {
      // Any partial file (network error OR user abort) must be removed so a later
// audioExists() check doesn't treat it as a completed download.
      if (audioPath) {
        try {
          await fileManager.removeAudioAtPath(audioPath)
        } catch {
          // best-effort cleanup
        }
      }
      if ((error as any)?.name === "AbortError") {
        await database.updateDownloadTask(taskId, "cancelled", 0)
        this.emit(track.id, 0, "cancelled")
      } else {
        const message = String(error)
        await database.updateDownloadTask(taskId, "failed", 0, message)
        this.emit(track.id, 0, "failed")
        throw new Error(message)
      }
    } finally {
      this.tasks.delete(track.id)
    }
  }

  async cancel(musicId: string): Promise<void> {
    this.tasks.get(musicId)?.abort()
    this.tasks.delete(musicId)
  }
}

export const downloadManager = new DownloadManager()
