import { Path } from "scripting"
import { fileManager } from "./file_manager"
import { PlaylistLocal, Track } from "./models"
import { settings } from "./settings"

function rowToTrack(row: any): Track {
  return {
    id: row.id,
    neteaseId: Number(row.netease_id),
    title: row.title,
    artist: row.artist,
    album: row.album,
    duration: Number(row.duration || 0),
    coverUrl: row.cover_url || undefined,
    audioUrl: row.audio_url || undefined,
    isDownloaded: Boolean(row.is_downloaded),
    fileSize: row.file_size ?? undefined,
    addedAt: Number(row.added_at),
    playCount: Number(row.play_count || 0),
    lastPlayedAt: row.last_played_at ?? undefined,
    isFavorite: Boolean(row.is_favorite),
    provider: "netease",
    fee: row.fee == null ? undefined : Number(row.fee),
  }
}

class Database {
  private db: SQLite.Database | null = null
  private dbPath: string | null = null
  private initPromise: Promise<void> | null = null
  private initPromisePath: string | null = null

  async init(): Promise<void> {
    const nextPath = Path.join(settings.getBasePath(), "melox.db")
    if (this.db && this.dbPath === nextPath) return
    if (this.initPromise) {
      if (this.initPromisePath === nextPath) return this.initPromise
      await this.initPromise
      return this.init()
    }

    this.initPromisePath = nextPath
    this.initPromise = (async () => {
      await fileManager.init()
      this.db = SQLite.open(nextPath)
      await this.createTables()
      this.dbPath = nextPath
    })()

    try {
      await this.initPromise
    } catch (error) {
      this.db = null
      this.dbPath = null
      throw error
    } finally {
      this.initPromise = null
      this.initPromisePath = null
    }
  }

  private ensure(): SQLite.Database {
    if (!this.db) throw new Error("Database not initialized")
    return this.db
  }

  private async createTables(): Promise<void> {
    const db = this.ensure()
    await db.execute(`
      CREATE TABLE IF NOT EXISTS music (
        id TEXT PRIMARY KEY,
        netease_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        artist TEXT NOT NULL,
        album TEXT NOT NULL,
        duration INTEGER NOT NULL,
        cover_url TEXT,
        audio_url TEXT,
        is_downloaded INTEGER DEFAULT 0,
        file_size INTEGER,
        added_at INTEGER NOT NULL,
        play_count INTEGER DEFAULT 0,
        last_played_at INTEGER,
        is_favorite INTEGER DEFAULT 0,
        fee INTEGER
      )
    `)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS playlist (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        cover TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        music_count INTEGER DEFAULT 0
      )
    `)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS playlist_music (
        playlist_id TEXT NOT NULL,
        music_id TEXT NOT NULL,
        added_at INTEGER NOT NULL,
        position INTEGER NOT NULL,
        PRIMARY KEY (playlist_id, music_id)
      )
    `)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS search_history (
        id TEXT PRIMARY KEY,
        keyword TEXT NOT NULL,
        searched_at INTEGER NOT NULL
      )
    `)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS download_task (
        id TEXT PRIMARY KEY,
        music_id TEXT NOT NULL,
        status TEXT NOT NULL,
        progress REAL DEFAULT 0,
        error TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `)

    // Indexes to avoid full-table scans on the common filtered/ordered queries.
    await db.execute(
      `CREATE INDEX IF NOT EXISTS idx_music_favorite ON music(is_favorite, added_at)`,
    )
    await db.execute(
      `CREATE INDEX IF NOT EXISTS idx_music_downloaded ON music(is_downloaded, added_at)`,
    )
    await db.execute(
      `CREATE INDEX IF NOT EXISTS idx_music_last_played ON music(last_played_at)`,
    )
    await db.execute(
      `CREATE INDEX IF NOT EXISTS idx_plmusic_playlist ON playlist_music(playlist_id, position)`,
    )
    await db.execute(
      `CREATE INDEX IF NOT EXISTS idx_plmusic_music ON playlist_music(music_id)`,
    )
    await db.execute(
      `CREATE INDEX IF NOT EXISTS idx_dltask_music ON download_task(music_id, created_at)`,
    )

    // Lightweight migrations for existing installs.
    await this.ensureColumn(db, "music", "fee", "INTEGER")
  }

  private async ensureColumn(
    db: SQLite.Database,
    table: string,
    column: string,
    type: string,
  ): Promise<void> {
    try {
      const cols = await db.fetchAll<any>(`PRAGMA table_info(${table})`)
      if (cols.some((c) => c.name === column)) return
      await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`)
    } catch {
      // Ignore if the column already exists or SQLite version is restricted.
    }
  }

  async upsertTrack(track: Track): Promise<void> {
    const db = this.ensure()
    await db.execute(
      `INSERT INTO music (
        id, netease_id, title, artist, album, duration, cover_url, audio_url,
        is_downloaded, file_size, added_at, play_count, last_played_at, is_favorite, fee
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title=excluded.title,
        artist=excluded.artist,
        album=excluded.album,
        duration=excluded.duration,
        cover_url=excluded.cover_url,
        audio_url=COALESCE(excluded.audio_url, music.audio_url),
        is_downloaded=MAX(music.is_downloaded, excluded.is_downloaded),
        file_size=COALESCE(excluded.file_size, music.file_size),
        is_favorite=MAX(music.is_favorite, excluded.is_favorite),
        fee=COALESCE(excluded.fee, music.fee)`,
      [
        track.id,
        track.neteaseId,
        track.title,
        track.artist,
        track.album,
        track.duration,
        track.coverUrl ?? null,
        track.audioUrl ?? null,
        track.isDownloaded ? 1 : 0,
        track.fileSize ?? null,
        track.addedAt,
        track.playCount,
        track.lastPlayedAt ?? null,
        track.isFavorite ? 1 : 0,
        track.fee ?? null,
      ],
    )
  }

  async getTrack(id: string): Promise<Track | null> {
    const rows = await this.ensure().fetchAll<any>("SELECT * FROM music WHERE id = ?", [id])
    return rows[0] ? rowToTrack(rows[0]) : null
  }

  async getAllTracks(): Promise<Track[]> {
    const rows = await this.ensure().fetchAll<any>("SELECT * FROM music ORDER BY added_at DESC")
    return rows.map(rowToTrack)
  }

  async getFavorites(): Promise<Track[]> {
    const rows = await this.ensure().fetchAll<any>(
      "SELECT * FROM music WHERE is_favorite = 1 ORDER BY added_at DESC",
    )
    return rows.map(rowToTrack)
  }

  async getDownloaded(): Promise<Track[]> {
    const rows = await this.ensure().fetchAll<any>(
      "SELECT * FROM music WHERE is_downloaded = 1 ORDER BY added_at DESC",
    )
    return rows.map(rowToTrack)
  }

  async getRecentTracks(limit = 50): Promise<Track[]> {
    const rows = await this.ensure().fetchAll<any>(
      `SELECT * FROM music
       WHERE last_played_at IS NOT NULL AND last_played_at > 0
       ORDER BY last_played_at DESC
       LIMIT ?`,
      [Math.max(1, Math.min(limit, 200))],
    )
    return rows.map(rowToTrack)
  }

  async searchLocal(keyword: string): Promise<Track[]> {
    // Escape LIKE metacharacters so a keyword containing % or _ is matched
    // literally instead of acting as a wildcard (e.g. "50_" would otherwise
    // match "500", "50s"...). Requires an explicit ESCAPE clause.
    const escaped = keyword.replace(/[\\%_]/g, (c) => `\\${c}`)
    const q = `%${escaped}%`
    const rows = await this.ensure().fetchAll<any>(
      `SELECT * FROM music
       WHERE title LIKE ? ESCAPE '\\' OR artist LIKE ? ESCAPE '\\' OR album LIKE ? ESCAPE '\\'
       ORDER BY play_count DESC, added_at DESC`,
      [q, q, q],
    )
    return rows.map(rowToTrack)
  }

  async setFavorite(id: string, favorite: boolean): Promise<void> {
    await this.ensure().execute("UPDATE music SET is_favorite = ? WHERE id = ?", [
      favorite ? 1 : 0,
      id,
    ])
  }

  async toggleFavorite(id: string): Promise<boolean> {
    const track = await this.getTrack(id)
    if (!track) return false
    const next = !track.isFavorite
    await this.setFavorite(id, next)
    return next
  }

  async markDownloaded(id: string, fileSize?: number, audioUrl?: string): Promise<void> {
    await this.ensure().execute(
      `UPDATE music SET is_downloaded = 1, file_size = COALESCE(?, file_size),
       audio_url = COALESCE(?, audio_url) WHERE id = ?`,
      [fileSize ?? null, audioUrl ?? null, id],
    )
  }

  /** Clear the downloaded flag + local paths for every track. Returns affected rows. */
  async clearAllDownloadFlags(): Promise<number> {
    const rows = await this.ensure().fetchAll<{ c: number }>(
      "SELECT COUNT(*) as c FROM music WHERE is_downloaded = 1",
    )
    await this.ensure().execute(
      "UPDATE music SET is_downloaded = 0, audio_url = NULL, file_size = 0 WHERE is_downloaded = 1",
    )
    return Number(rows[0]?.c || 0)
  }

  /** Drop remote stream URLs left by older online plays; keep local download paths. */
  async clearRemoteAudioUrls(): Promise<number> {
    const rows = await this.ensure().fetchAll<{ c: number }>(
      `SELECT COUNT(*) as c FROM music
       WHERE is_downloaded = 0 AND audio_url IS NOT NULL AND audio_url != ''`,
    )
    await this.ensure().execute(
      `UPDATE music SET audio_url = NULL
       WHERE is_downloaded = 0 AND audio_url IS NOT NULL AND audio_url != ''`,
    )
    return Number(rows[0]?.c || 0)
  }

  async updatePlayCount(id: string): Promise<void> {
    await this.ensure().execute(
      `UPDATE music SET play_count = play_count + 1, last_played_at = ? WHERE id = ?`,
      [Date.now(), id],
    )
  }

  async deleteTrack(id: string): Promise<void> {
    await fileManager.removeTrackFiles(id)
    await this.ensure().execute("DELETE FROM music WHERE id = ?", [id])
    await this.ensure().execute("DELETE FROM playlist_music WHERE music_id = ?", [id])
  }

  async createPlaylist(name: string): Promise<PlaylistLocal> {
    const now = Date.now()
    const playlist: PlaylistLocal = {
      id: `pl_${now}_${Math.floor(Math.random() * 1000)}`,
      name,
      createdAt: now,
      updatedAt: now,
      musicCount: 0,
    }
    await this.ensure().execute(
      `INSERT INTO playlist (id, name, cover, created_at, updated_at, music_count)
       VALUES (?, ?, NULL, ?, ?, 0)`,
      [playlist.id, playlist.name, now, now],
    )
    return playlist
  }

  async getPlaylists(): Promise<PlaylistLocal[]> {
    const rows = await this.ensure().fetchAll<any>(
      "SELECT * FROM playlist ORDER BY updated_at DESC",
    )
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      cover: row.cover || undefined,
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
      musicCount: Number(row.music_count || 0),
    }))
  }

  async addToPlaylist(playlistId: string, musicId: string): Promise<void> {
    const db = this.ensure()
    const existing = await db.fetchAll<any>(
      "SELECT 1 FROM playlist_music WHERE playlist_id = ? AND music_id = ?",
      [playlistId, musicId],
    )
    if (existing.length > 0) return
    const posRows = await db.fetchAll<any>(
      "SELECT COALESCE(MAX(position), -1) AS max_pos FROM playlist_music WHERE playlist_id = ?",
      [playlistId],
    )
    const position = Number(posRows[0]?.max_pos ?? -1) + 1
    await db.execute(
      `INSERT INTO playlist_music (playlist_id, music_id, added_at, position)
       VALUES (?, ?, ?, ?)`,
      [playlistId, musicId, Date.now(), position],
    )
    await db.execute(
      `UPDATE playlist SET music_count = music_count + 1, updated_at = ? WHERE id = ?`,
      [Date.now(), playlistId],
    )
  }

  async getPlaylistTracks(playlistId: string): Promise<Track[]> {
    const rows = await this.ensure().fetchAll<any>(
      `SELECT m.* FROM music m
       INNER JOIN playlist_music pm ON pm.music_id = m.id
       WHERE pm.playlist_id = ?
       ORDER BY pm.position ASC`,
      [playlistId],
    )
    return rows.map(rowToTrack)
  }

  async removeFromPlaylist(playlistId: string, musicId: string): Promise<void> {
    const db = this.ensure()
    const existing = await db.fetchAll<any>(
      "SELECT 1 FROM playlist_music WHERE playlist_id = ? AND music_id = ?",
      [playlistId, musicId],
    )
    if (existing.length === 0) return
    await db.execute(
      "DELETE FROM playlist_music WHERE playlist_id = ? AND music_id = ?",
      [playlistId, musicId],
    )
    const countRows = await db.fetchAll<any>(
      "SELECT COUNT(*) AS c FROM playlist_music WHERE playlist_id = ?",
      [playlistId],
    )
    await db.execute(
      `UPDATE playlist SET music_count = ?, updated_at = ? WHERE id = ?`,
      [Number(countRows[0]?.c || 0), Date.now(), playlistId],
    )
  }

  async deletePlaylist(id: string): Promise<void> {
    await this.ensure().execute("DELETE FROM playlist_music WHERE playlist_id = ?", [id])
    await this.ensure().execute("DELETE FROM playlist WHERE id = ?", [id])
  }

  async addSearchHistory(keyword: string): Promise<void> {
    const id = `sh_${Date.now()}`
    await this.ensure().execute(
      `INSERT INTO search_history (id, keyword, searched_at) VALUES (?, ?, ?)`,
      [id, keyword, Date.now()],
    )
    // keep latest 20 unique-ish by trimming old
    await this.ensure().execute(
      `DELETE FROM search_history WHERE id NOT IN (
         SELECT id FROM search_history ORDER BY searched_at DESC LIMIT 20
       )`,
    )
  }

  async getSearchHistory(): Promise<string[]> {
    const rows = await this.ensure().fetchAll<any>(
      "SELECT keyword FROM search_history ORDER BY searched_at DESC LIMIT 20",
    )
    const seen = new Set<string>()
    const result: string[] = []
    for (const row of rows) {
      if (!seen.has(row.keyword)) {
        seen.add(row.keyword)
        result.push(row.keyword)
      }
    }
    return result
  }

  async clearSearchHistory(): Promise<void> {
    await this.ensure().execute("DELETE FROM search_history")
  }

  async createDownloadTask(musicId: string): Promise<string> {
    const id = `dl_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    const now = Date.now()
    await this.ensure().execute(
      `INSERT INTO download_task (id, music_id, status, progress, error, created_at, updated_at)
       VALUES (?, ?, 'pending', 0, NULL, ?, ?)`,
      [id, musicId, now, now],
    )
    return id
  }

  async updateDownloadTask(
    id: string,
    status: string,
    progress: number,
    error?: string,
  ): Promise<void> {
    await this.ensure().execute(
      `UPDATE download_task SET status = ?, progress = ?, error = ?, updated_at = ? WHERE id = ?`,
      [status, progress, error ?? null, Date.now(), id],
    )
  }

  async getDownloadTaskByMusicId(musicId: string): Promise<any | null> {
    const rows = await this.ensure().fetchAll<any>(
      `SELECT * FROM download_task WHERE music_id = ? ORDER BY created_at DESC LIMIT 1`,
      [musicId],
    )
    return rows[0] || null
  }
}

export const database = new Database()
