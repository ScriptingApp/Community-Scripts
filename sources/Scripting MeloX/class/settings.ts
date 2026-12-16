import { Path } from "scripting"
import { MusicQuality } from "./netease/types"
import { sessionGetLatest, sessionSet } from "./session_store"

const KEYS = {
  cookie: "melox_cookie",
  quality: "melox_quality",
  storageLocation: "melox_storage_location",
  lyricsMotion: "melox_lyrics_motion",
  lyricsOffsets: "melox_lyrics_offsets",
  lockScreenLyrics: "melox_lock_screen_lyrics",
  profile: "melox_profile",
} as const

export type StorageLocation = "appGroup" | "iCloud"
export type LyricsMotionMode = "full" | "reduced"

type AuthState = { cookie: string; updatedAt: number; token?: string }
export type Profile = { userId: number; nickname: string; avatarUrl?: string }
type ProfileState = { profile: Profile | null; updatedAt: number; authToken: string }

let authoritativeAuth: AuthState | null = null
let authoritativeProfile: ProfileState | null = null

/** Install the SQLite snapshot for synchronous consumers in this runtime. */
export function installAuthoritativeAuthSnapshot(snapshot: {
  token: string
  cookie: string
  profile: Profile | null
  version: number
}): void {
  // SQLite versions are monotonic. A delayed SELECT from this runtime must not
  // reinstall an older snapshot after a newer local operation has completed.
  if (authoritativeAuth && snapshot.version < authoritativeAuth.updatedAt) return
  if (
    authoritativeAuth &&
    snapshot.version === authoritativeAuth.updatedAt &&
    snapshot.token !== authoritativeAuth.token
  ) return
  authoritativeAuth = {
    cookie: snapshot.cookie,
    updatedAt: snapshot.version,
    token: snapshot.token,
  }
  authoritativeProfile = {
    profile: snapshot.profile,
    updatedAt: snapshot.version,
    authToken: snapshot.token,
  }
}

function minimalAuthCookie(raw: string): string {
  const allowed = new Set(["MUSIC_U", "MUSIC_A", "__csrf", "NMTID"])
  const values = new Map<string, string>()
  const text = raw.trim()
  if (!text) return ""
  if (!text.includes("=")) {
    return /^[A-Za-z0-9+/_-]{40,}$/.test(text) ? text : ""
  }
  for (const pair of text.split(";")) {
    const index = pair.indexOf("=")
    if (index <= 0) continue
    const name = pair.slice(0, index).trim()
    const value = pair.slice(index + 1).trim()
    if (/[\x00-\x20\x7f;,"\\]/.test(value)) continue
    if (allowed.has(name) && value && value.length <= 4096) values.set(name, value)
  }
  return Array.from(values.entries()).map(([name, value]) => `${name}=${value}`).join("; ")
}

function newAuthToken(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function legacyCookie(): string {
  try {
    const shared = Storage.get<string>(KEYS.cookie, { shared: true })
    if (typeof shared === "string") return shared.trim()
  } catch {
    // fall through
  }
  try {
    const privateValue = Storage.get<string>(KEYS.cookie)
    return typeof privateValue === "string" ? privateValue.trim() : ""
  } catch {
    return ""
  }
}

class Settings {
  private authState(): AuthState {
    if (authoritativeAuth) return authoritativeAuth
    const shared = sessionGetLatest<AuthState>(KEYS.cookie)
    if (shared && typeof shared.cookie === "string") {
      const minimal = minimalAuthCookie(shared.cookie)
      if (minimal === shared.cookie.trim()) return shared
      const migrated = {
        cookie: minimal,
        updatedAt: Math.max(Date.now(), shared.updatedAt + 1),
        token: newAuthToken(),
      }
      sessionSet(KEYS.cookie, migrated)
      return migrated
    }
    const legacy = minimalAuthCookie(legacyCookie())
    if (!legacy) return { cookie: "", updatedAt: 0, token: "logged-out" }
    const migrated = { cookie: legacy, updatedAt: Date.now(), token: newAuthToken() }
    sessionSet(KEYS.cookie, migrated)
    return migrated
  }

  getCookie(): string {
    return this.authState().cookie.trim()
  }

  getAuthUpdatedAt(): number {
    return this.authState().updatedAt
  }

  getAuthToken(): string {
    return this.authState().token ?? `legacy-${this.authState().updatedAt}`
  }

  setCookie(cookie: string, expectedToken?: string): string | null {
    const current = this.authState()
    const currentToken = current.token ?? `legacy-${current.updatedAt}`
    if (expectedToken != null && currentToken !== expectedToken) return null
    const value = minimalAuthCookie(cookie)
    const token = newAuthToken()
    sessionSet(KEYS.cookie, {
      cookie: value,
      updatedAt: Math.max(Date.now(), current.updatedAt + 1),
      token,
    })
    return token
  }

  clearCookie() {
    // Keep an authoritative empty tombstone. An async file deletion could let an
    // older App Group value win again before removal completes or if it fails.
    const current = this.authState()
    const token = newAuthToken()
    sessionSet(KEYS.cookie, {
      cookie: "",
      updatedAt: Math.max(Date.now(), current.updatedAt + 1),
      token,
    })
    this.setProfile(null, token)
  }

  isLoggedIn(): boolean {
    const cookie = this.getCookie()
    if (/(?:^|;\s*)MUSIC_U=[^;\s]+/.test(cookie)) return true
    // A bare token (no key=value pairs) is only accepted when it looks like an
    // actual MUSIC_U value: a long hex/base64 string. This avoids treating
    // arbitrary pasted text as a valid login.
    return !cookie.includes("=") && /^[A-Za-z0-9+/_-]{40,}$/.test(cookie)
  }

  getQuality(): MusicQuality {
    return (Storage.get<MusicQuality>(KEYS.quality) ?? "exhigh") as MusicQuality
  }

  setQuality(quality: MusicQuality) {
    Storage.set(KEYS.quality, quality)
  }

  getStorageLocation(): StorageLocation {
    return (Storage.get<StorageLocation>(KEYS.storageLocation) ?? "appGroup") as StorageLocation
  }

  setStorageLocation(location: StorageLocation) {
    Storage.set(KEYS.storageLocation, location)
  }

  /**
   * Whether to show a Live Activity with the current lyric line. Off by
   * default: it is line-level only (ActivityKit refresh budget) and some users
   * would rather keep the Lock Screen clear.
   */
  getLockScreenLyricsEnabled(): boolean {
    return Storage.get<boolean>(KEYS.lockScreenLyrics) ?? false
  }

  setLockScreenLyricsEnabled(enabled: boolean): void {
    Storage.set(KEYS.lockScreenLyrics, enabled)
  }

  getLyricsMotionMode(): LyricsMotionMode {
    return (Storage.get<LyricsMotionMode>(KEYS.lyricsMotion) ?? "full") as LyricsMotionMode
  }

  setLyricsMotionMode(mode: LyricsMotionMode) {
    Storage.set(KEYS.lyricsMotion, mode)
  }

  /**
   * Per-track lyric timing offset in milliseconds. Positive values make the
   * lyrics appear later, matching the sign convention of LRC `[offset:]`.
   */
  getLyricsOffsetMs(trackId: string): number {
    if (!trackId) return 0
    const table = Storage.get<Record<string, number>>(KEYS.lyricsOffsets) ?? {}
    const value = table[trackId]
    return typeof value === "number" && Number.isFinite(value) ? value : 0
  }

  setLyricsOffsetMs(trackId: string, offsetMs: number) {
    if (!trackId) return
    const table = Storage.get<Record<string, number>>(KEYS.lyricsOffsets) ?? {}
    const clamped = Math.max(-5000, Math.min(5000, Math.round(offsetMs)))
    if (clamped === 0) delete table[trackId]
    else table[trackId] = clamped
    Storage.set(KEYS.lyricsOffsets, table)
  }

  getBasePath(): string {
    const location = this.getStorageLocation()
    return location === "iCloud"
      ? Path.join(FileManager.iCloudDocumentsDirectory, "Scripting MeloX")
      : Path.join(FileManager.appGroupDocumentsDirectory, "Scripting MeloX")
  }

  getProfile(): Profile | null {
    const authToken = this.getAuthToken()
    if (!this.isLoggedIn()) return null
    if (authoritativeProfile) {
      return authoritativeProfile.authToken === authToken ? authoritativeProfile.profile : null
    }
    const shared = sessionGetLatest<ProfileState>(KEYS.profile)
    if (shared && "profile" in shared) {
      return shared.authToken === authToken ? shared.profile : null
    }
    // A legacy profile has no proof that it belongs to the current cookie.
    // AuthStore/accountProfile will repopulate a token-bound profile.
    return null
  }

  setProfile(profile: Profile | null, expectedAuthToken?: string): boolean {
    const authToken = this.getAuthToken()
    if (expectedAuthToken != null && authToken !== expectedAuthToken) return false
    sessionSet(KEYS.profile, { profile, updatedAt: Date.now(), authToken })
    if (profile) Storage.set(KEYS.profile, profile)
    else Storage.remove(KEYS.profile)
    return true
  }
}

export const settings = new Settings()
