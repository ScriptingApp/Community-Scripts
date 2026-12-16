import { useEffect, useState } from "scripting"
import { database } from "./database"
import { Track } from "./models"
import { player } from "./player"

type FavoriteListener = (id: string, favorite: boolean) => void

/**
 * Lightweight app-wide favorite sync. A star toggled on one page (player, a
 * track list, search, playlist detail) must be reflected everywhere else that
 * happens to be mounted. Pages subscribe via `useFavorite`; writes go through
 * `setFavorite` / `toggleFavorite` so the DB, the player's in-memory queue and
 * every subscriber update together.
 */
class FavoritesBus {
  private listeners = new Set<FavoriteListener>()
  /** Last-known favorite state per track id, so late-mounting pages can seed. */
  private state = new Map<string, boolean>()
  /** Serialize writes per track so rapid toggles cannot read the same old value. */
  private pending = new Map<string, Promise<void>>()

  subscribe(listener: FavoriteListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /** Current known state for an id, or the provided fallback. */
  get(id: string, fallback: boolean): boolean {
    return this.state.has(id) ? this.state.get(id)! : fallback
  }

  private broadcast(id: string, favorite: boolean): void {
    this.state.set(id, favorite)
    // Keep the player's queue/current track in sync (now-playing star, queue).
    player.setFavoriteFlag(id, favorite)
    this.listeners.forEach((l) => l(id, favorite))
  }

  private enqueue<T>(id: string, operation: () => Promise<T>): Promise<T> {
    const previous = this.pending.get(id) ?? Promise.resolve()
    const result = previous.catch(() => {}).then(operation)
    const settled = result.then(() => {}, () => {})
    this.pending.set(id, settled)
    void settled.then(() => {
      if (this.pending.get(id) === settled) this.pending.delete(id)
    })
    return result
  }

  private async persist(track: Track, favorite: boolean): Promise<void> {
    await database.init()
    // Ensure the row exists before flipping (online-only tracks may be absent).
    await database.upsertTrack({ ...track, isFavorite: track.isFavorite })
    await database.setFavorite(track.id, favorite)
    this.broadcast(track.id, favorite)
  }

  /** Persist an explicit favorite value and notify everyone. */
  setFavorite(track: Track, favorite: boolean): Promise<void> {
    return this.enqueue(track.id, () => this.persist(track, favorite))
  }

  /** Flip and persist; returns the new value. */
  toggle(track: Track): Promise<boolean> {
    return this.enqueue(track.id, async () => {
      const next = !this.get(track.id, track.isFavorite)
      await this.persist(track, next)
      return next
    })
  }
}

export const favorites = new FavoritesBus()

/**
 * Subscribe a component to a track's favorite state. Returns the live value,
 * seeded from the bus (or the track's own flag), updated whenever any page
 * toggles that same id.
 */
export function useFavorite(track: Track | null | undefined): boolean {
  const id = track?.id ?? ""
  const initial = favorites.get(id, track?.isFavorite ?? false)
  const [fav, setFav] = useState(initial)

  useEffect(() => {
    setFav(favorites.get(id, track?.isFavorite ?? false))
    if (!id) return
    return favorites.subscribe((changedId, value) => {
      if (changedId === id) setFav(value)
    })
  }, [id, track?.isFavorite])

  return fav
}
