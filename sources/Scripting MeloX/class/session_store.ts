import { Path } from "scripting"

/**
 * Cross-entry session bus for MeloX.
 *
 * Home tab / script-run / widget are separate processes. Scripting `Storage`
 * has proven unreliable for live cross-entry reads (Home plays, script page
 * still empty). Primary bus: JSON under App Group Documents.
 * Secondary: Storage shared + private mirror.
 */

const SESSION_SHARED = { shared: true } as const
const BUS_DIR_NAME = "Scripting MeloX"
const BUS_SUBDIR = "session-bus"

let busDirReady = false

function busDir(): string {
  return Path.join(FileManager.appGroupDocumentsDirectory, BUS_DIR_NAME, BUS_SUBDIR)
}

function busPath(key: string): string {
  const safe = key.replace(/[^a-zA-Z0-9._-]/g, "_")
  return Path.join(busDir(), `${safe}.json`)
}

function ensureBusDirSync(): void {
  if (busDirReady) return
  try {
    // Fire-and-forget; subsequent writes still work once the dir exists.
    void FileManager.createDirectory(busDir(), true).then(() => {
      busDirReady = true
    })
  } catch {
    // ignore
  }
}

function readFileJson<T>(key: string): T | null {
  try {
    ensureBusDirSync()
    const path = busPath(key)
    // exists() is async in Scripting — just try read and treat failure as miss.
    const text = FileManager.readAsStringSync(path, "utf8")
    if (!text) return null
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

function writeFileJson(key: string, value: unknown): boolean {
  try {
    ensureBusDirSync()
    const path = busPath(key)
    const text = JSON.stringify(value)
    try {
      FileManager.writeAsStringSync(path, text, "utf8")
      busDirReady = true
      return true
    } catch {
      // Directory may not exist yet. Queue exactly one guarded retry; report
      // that the authoritative synchronous file write did not complete.
      void FileManager.createDirectory(busDir(), true)
        .then(() => {
          const latest = storageGet<unknown>(key)
          // Only write if this queued value is still the exact latest mirror.
          // This also protects equal/missing timestamps and generic bus values.
          if (JSON.stringify(latest) !== text) return
          return FileManager.writeAsString(path, text, "utf8")
        })
        .then(() => {
          busDirReady = true
        })
        .catch(() => {
          // Storage mirrors remain available for sessionGetLatest arbitration.
        })
      return false
    }
  } catch {
    return false
  }
}

function removeFileJson(key: string): void {
  try {
    const path = busPath(key)
    void FileManager.remove(path)
  } catch {
    // ignore
  }
}

function storageSet<T>(key: string, value: T): void {
  try {
    Storage.set(key, value, SESSION_SHARED)
  } catch {
    // ignore
  }
  try {
    Storage.set(key, value)
  } catch {
    // ignore
  }
}

function storageValues<T>(key: string): T[] {
  const values: T[] = []
  try {
    const shared = Storage.get<T>(key, SESSION_SHARED)
    if (shared != null) values.push(shared)
  } catch {
    // ignore
  }
  try {
    const privateValue = Storage.get<T>(key)
    if (privateValue != null) values.push(privateValue)
  } catch {
    // ignore
  }
  return values
}

function storageGet<T>(key: string): T | null {
  return storageValues<T>(key)[0] ?? null
}

function storageRemove(key: string): void {
  try {
    Storage.remove(key, SESSION_SHARED)
  } catch {
    // ignore
  }
  try {
    Storage.remove(key)
  } catch {
    // ignore
  }
}

/** Write App Group file first, then mirror into Storage. */
export function sessionSet<T>(key: string, value: T): boolean {
  const ok = writeFileJson(key, value)
  storageSet(key, value)
  return ok
}

/**
 * Read App Group file first (authoritative), then Storage.
 * Promote Storage-only hits onto the file bus.
 */
export function sessionGet<T>(key: string): T | null {
  const fromFile = readFileJson<T>(key)
  if (fromFile != null) return fromFile

  const fromStorage = storageGet<T>(key)
  if (fromStorage != null) {
    writeFileJson(key, fromStorage)
    return fromStorage
  }
  return null
}

/**
 * Read every cache transport and choose by version without writing anything.
 * Reads must be side-effect free: promoting a selected cache value after an
 * unlocked read can overwrite a newer cross-process write (TOCTOU). Ties favor
 * an explicit empty/tombstone-shaped value.
 */
export function sessionGetLatest<T extends { updatedAt?: number }>(key: string): T | null {
  const candidates = [readFileJson<T>(key), ...storageValues<T>(key)].filter(
    (value): value is T => value != null,
  )
  if (candidates.length === 0) return null
  return candidates.reduce((latest, candidate) => {
    const latestTime = Number(latest.updatedAt ?? 0)
    const candidateTime = Number(candidate.updatedAt ?? 0)
    if (candidateTime > latestTime) return candidate
    if (candidateTime < latestTime) return latest
    const candidateTombstone =
      ("cookie" in candidate && candidate.cookie === "") ||
      ("profile" in candidate && candidate.profile == null)
    const latestTombstone =
      ("cookie" in latest && latest.cookie === "") ||
      ("profile" in latest && latest.profile == null)
    return candidateTombstone && !latestTombstone ? candidate : latest
  })
}

export function sessionRemove(key: string): void {
  removeFileJson(key)
  storageRemove(key)
}

export function sessionBusPath(key: string): string {
  return busPath(key)
}
