import { Path } from "scripting"
import { installAuthoritativeAuthSnapshot, settings, type Profile } from "./settings"

const AUTH_DIR = "Scripting MeloX"
const AUTH_DB = "auth-state.db"
const AUTH_MIGRATION_MARKER = "auth-migration-v1.done"

type AuthRow = {
  token: string
  cookie: string
  profile_json: string | null
  version: number
  state: string
}

export type AuthSnapshot = {
  token: string
  cookie: string
  profile: Profile | null
  version: number
  loggedIn: boolean
}

function newToken(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function parseProfile(raw: string | null): Profile | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Profile
    if (!Number.isFinite(value?.userId) || !value?.nickname) return null
    return value
  } catch {
    return null
  }
}

class AuthStore {
  private db: SQLite.Database | null = null
  private initPromise: Promise<void> | null = null

  private async init(): Promise<void> {
    if (this.db) return
    if (this.initPromise) return this.initPromise
    this.initPromise = (async () => {
      const dir = Path.join(FileManager.appGroupDocumentsDirectory, AUTH_DIR)
      await FileManager.createDirectory(dir, true)
      const db = SQLite.open(Path.join(dir, AUTH_DB), {
        foreignKeysEnabled: true,
        readonly: false,
        label: "MeloX Auth",
        busyMode: 5,
        journalMode: "wal",
        maximumReaderCount: 4,
      })
      await db.execute(`
        CREATE TABLE IF NOT EXISTS auth_state (
          id INTEGER PRIMARY KEY CHECK(id = 1),
          token TEXT NOT NULL,
          cookie TEXT NOT NULL,
          profile_json TEXT,
          version INTEGER NOT NULL,
          state TEXT NOT NULL
        )
      `)
      // Legacy state may be consumed exactly once. If the DB is later removed
      // or rebuilt, the durable migration marker forces a logged-out baseline
      // instead of resurrecting stale Storage/session-bus cookies.
      const markerPath = Path.join(dir, AUTH_MIGRATION_MARKER)
      let migrationDone = false
      try {
        migrationDone = FileManager.readAsStringSync(markerPath, "utf8") === "done"
      } catch {
        // Missing marker means this install may consume legacy state once.
      }
      const cookie = migrationDone ? "" : settings.getCookie()
      const profile = migrationDone ? null : settings.getProfile()
      const token = migrationDone ? newToken() : settings.getAuthToken() || newToken()
      const version = migrationDone
        ? Date.now()
        : Math.max(Date.now(), settings.getAuthUpdatedAt() + 1)
      const loggedIn = !migrationDone && settings.isLoggedIn()
      await db.execute(
        `INSERT OR IGNORE INTO auth_state
          (id, token, cookie, profile_json, version, state)
         VALUES (1, ?, ?, ?, ?, ?)`,
        [
          token,
          cookie,
          profile ? JSON.stringify(profile) : null,
          version,
          loggedIn ? "logged_in" : "logged_out",
        ],
      )
      try {
        FileManager.writeAsStringSync(markerPath, "done", "utf8")
      } catch {
        await FileManager.writeAsString(markerPath, "done", "utf8")
      }
      this.db = db
    })()
    try {
      await this.initPromise
    } catch (error) {
      this.db = null
      throw error
    } finally {
      this.initPromise = null
    }
  }

  private async row(): Promise<AuthRow> {
    await this.init()
    return await this.db!.fetchOne<AuthRow>(
      `SELECT token, cookie, profile_json, version, state FROM auth_state WHERE id = 1`,
    )
  }

  private snapshotOf(row: AuthRow): AuthSnapshot {
    return {
      token: row.token,
      cookie: row.cookie,
      profile: parseProfile(row.profile_json),
      version: Number(row.version),
      loggedIn: row.state === "logged_in" && Boolean(row.cookie),
    }
  }

  private install(snapshot: AuthSnapshot): void {
    installAuthoritativeAuthSnapshot(snapshot)
  }

  async snapshot(): Promise<AuthSnapshot> {
    const snapshot = this.snapshotOf(await this.row())
    this.install(snapshot)
    return snapshot
  }

  async syncMirror(): Promise<void> {
    await this.snapshot()
  }

  /** Atomic cross-process compare-and-set of cookie + profile. */
  async commitLogin(
    cookie: string,
    profile: Profile,
    expectedToken: string,
  ): Promise<AuthSnapshot | null> {
    await this.init()
    const token = newToken()
    await this.db!.execute(
      `UPDATE auth_state
       SET token = ?, cookie = ?, profile_json = ?, version = version + 1, state = 'logged_in'
       WHERE id = 1 AND token = ?`,
      [token, cookie, JSON.stringify(profile), expectedToken],
    )
    const snapshot = this.snapshotOf(await this.row())
    this.install(snapshot)
    return snapshot.token === token ? snapshot : null
  }

  /** Logout always advances the authoritative row and invalidates every old CAS. */
  async logout(): Promise<AuthSnapshot> {
    await this.init()
    // Retry CAS until this logout is the latest linearized auth operation.
    // A concurrent login can only use the token observed before this update;
    // advancing it here invalidates that login's expected token.
    for (let attempt = 0; attempt < 5; attempt++) {
      const current = await this.row()
      const token = newToken()
      await this.db!.execute(
        `UPDATE auth_state
         SET token = ?, cookie = '', profile_json = NULL,
             version = version + 1, state = 'logged_out'
         WHERE id = 1 AND token = ?`,
        [token, current.token],
      )
      const snapshot = this.snapshotOf(await this.row())
      this.install(snapshot)
      if (snapshot.token === token) return snapshot
    }
    throw new Error("退出登录时认证状态持续冲突，请重试")
  }

  async updateProfile(profile: Profile | null, expectedToken: string): Promise<boolean> {
    await this.init()
    await this.db!.execute(
      `UPDATE auth_state
       SET profile_json = ?, version = version + 1
       WHERE id = 1 AND token = ?`,
      [profile ? JSON.stringify(profile) : null, expectedToken],
    )
    const snapshot = this.snapshotOf(await this.row())
    this.install(snapshot)
    return snapshot.token === expectedToken &&
      (profile == null ? snapshot.profile == null : snapshot.profile?.userId === profile.userId)
  }
}

export const authStore = new AuthStore()
