/**
 * Shared formatting / small utility helpers used across pages.
 * Keeps play-count / duration / shuffle logic in one place instead of being
 * re-defined per page.
 */

/** Fisher–Yates in-place shuffle on a copy. */
export function shuffle<T>(items: T[]): T[] {
  const arr = items.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}

/**
 * Human-readable play count, e.g. 12345 → "1.2万次播放".
 * `fallback` is returned when the count is missing / zero.
 */
export function formatPlayCount(n: number | undefined, fallback = ""): string {
  if (!n) return fallback
  if (n >= 100000000) return `${(n / 100000000).toFixed(1)}亿次播放`
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万次播放`
  return `${n}次播放`
}

/** mm:ss (or h:mm:ss) from seconds. */
export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) seconds = 0
  const total = Math.floor(seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m)
  const ss = String(s).padStart(2, "0")
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}
