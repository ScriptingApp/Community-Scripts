import { fetch } from "scripting"
import { LyricLine } from "./types"
import { parseTTML, parseTTMLMetadata } from "./ttml"

/**
 * AMLL TTML DB client. The database is keyed by NetEase song id and serves
 * community-authored word-timed TTML, which is usually richer than the official
 * YRC (background harmonies, duet roles, romanization).
 */

const ENDPOINT = "https://amlldb.bikonoo.com/ncm-lyrics"
const TIMEOUT_SECONDS = 6

type CacheEntry = {
  lines: LyricLine[]
  /** Embedded musicName, retained so the title check also covers cache hits. */
  musicName?: string
  expiresAt: number
}

// A short in-memory cache keeps repeat/prev-next within one session from
// re-fetching. Misses are cached too, so a song without AMLL lyrics does not
// pay the network cost on every replay.
const cache = new Map<number, CacheEntry>()
const CACHE_TTL_MS = 10 * 60 * 1000
const CACHE_LIMIT = 64

function readCache(songId: number): CacheEntry | undefined {
  const entry = cache.get(songId)
  if (!entry) return undefined
  if (entry.expiresAt <= Date.now()) {
    cache.delete(songId)
    return undefined
  }
  return entry
}

function writeCache(songId: number, lines: LyricLine[], musicName?: string): void {
  if (cache.size >= CACHE_LIMIT) {
    const oldest = cache.keys().next()
    if (!oldest.done) cache.delete(oldest.value)
  }
  cache.set(songId, { lines, musicName, expiresAt: Date.now() + CACHE_TTL_MS })
}

function normalizeTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/[（(\[【].*?[)）\]】]/g, "")
    .replace(/[\s\-_,.'"!?、，。！？]/g, "")
    .trim()
}

/**
 * Reject a document that was keyed to a different track. AMLL entries are keyed
 * by NetEase id, but mirrors occasionally serve a stale or mismatched file, and
 * a wrong-song lyric is far worse than falling back to the official one.
 */
function titleMatches(musicName: string | undefined, title: string | undefined): boolean {
  if (!musicName || !title) return true
  const embedded = normalizeTitle(musicName)
  const expected = normalizeTitle(title)
  if (!embedded || !expected) return true
  return embedded.includes(expected) || expected.includes(embedded)
}

/**
 * Fetch AMLL word-timed lyrics for a NetEase song id.
 * Returns an empty array for any failure, so the caller keeps the official
 * lyrics rather than showing nothing.
 */
export async function fetchAmllLyrics(songId: number, title?: string): Promise<LyricLine[]> {
  if (!Number.isFinite(songId) || songId <= 0) return []
  const cached = readCache(songId)
  if (cached) return titleMatches(cached.musicName, title) ? cached.lines : []

  try {
    const response = await fetch(`${ENDPOINT}/${songId}.ttml`, { timeout: TIMEOUT_SECONDS })
    if (!response.ok) {
      writeCache(songId, [])
      return []
    }
    const source = await response.text()

    // The mirror answers 200 with a plain-text "歌词不存在" body for misses.
    if (!source || !source.includes("<tt")) {
      writeCache(songId, [])
      return []
    }
    const metadata = parseTTMLMetadata(source)
    if (metadata.ncmId && metadata.ncmId !== String(songId)) {
      writeCache(songId, [])
      return []
    }
    const lines = parseTTML(source)
    // Only a word-timed document is worth overriding the official source with.
    const wordTimed = lines.filter((line) => line.syllables.length > 0).length
    const result = wordTimed >= Math.max(1, Math.floor(lines.length * 0.5)) ? lines : []
    writeCache(songId, result, metadata.musicName)
    return titleMatches(metadata.musicName, title) ? result : []
  } catch {
    // Network/abort failures are not cached: a later retry may succeed.
    return []
  }
}
