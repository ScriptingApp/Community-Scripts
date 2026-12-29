import { AppResources } from "../../../../constants/AppResources"
import { getDB } from "../../../../modules/AppDB"
import type { TestFlightApp, TestFlightBuild } from "../../types"
import { tr } from "../../../../localization"

export type CatalogEntry = { id: string; etag: string | null; apps: TestFlightApp[]; listed?: false; builds?: TestFlightBuild[] }

export type CatalogSnapshot = { etag: string | null; entries: CatalogEntry[]; indexRevision: number; format: 1 }
type CatalogIndex = Pick<CatalogSnapshot, "etag" | "entries">

const table = AppResources.testFlightCatalog
const ownerRevisions = new Map<string, number>()
let pendingWrites = Promise.resolve()

// Serialize deletion behind submitted writes; reject stale handles submitted afterwards.
const serializeWrite = <Result,>(operation: () => Promise<Result>) => {
  const task = pendingWrites.then(operation)
  pendingWrites = task.then(() => undefined, () => undefined)
  return task
}

const ownerKey = (accountId: string, dsId: string) => JSON.stringify([accountId, dsId])

const validETag = (value: unknown) => value === null || typeof value === "string"

const decode = (raw?: string): CatalogSnapshot | undefined => {
  if (!raw) return
  try {
    const snapshot = JSON.parse(raw) as CatalogSnapshot | null
    if (!snapshot || snapshot.format !== 1 || !Number.isSafeInteger(snapshot.indexRevision) ||
        snapshot.indexRevision < 0 || !validETag(snapshot.etag) || !Array.isArray(snapshot.entries) ||
        !snapshot.entries.every(entry => entry && typeof entry.id === "string" && validETag(entry.etag) &&
          (entry.builds === undefined || Array.isArray(entry.builds)) &&
          Array.isArray(entry.apps) && entry.apps.every(app => app?.id === entry.id &&
            typeof app.name === "string" && typeof app.platform === "string"))) return
    return snapshot
  } catch {
    return undefined
  }
}

const withBuilds = (entry: CatalogEntry, builds: TestFlightBuild[]): CatalogEntry => {
  const existing = new Set(entry.apps.map(app => app.latest?.id))
  const unique = new Map(builds.filter(build => (build?.available || build?.deviceIncompatible) && !existing.has(build.id))
    .map(build => [build.id, build]))
  return { ...entry, builds: unique.size ? [...unique.values()].slice(-8) : undefined }
}

export const openCatalog = async (scope: string) => {
  const [accountId, dsId] = JSON.parse(scope) as [string, string, string]
  const owner = ownerKey(accountId, dsId)
  const revision = ownerRevisions.get(owner)
  const db = await getDB()
  await db.execute(`CREATE TABLE IF NOT EXISTS ${table} (
    scope TEXT PRIMARY KEY NOT NULL,
    snapshot TEXT NOT NULL
  )`)
  const readRow = () => db.fetchOne<{ snapshot: string }>(`SELECT snapshot FROM ${table} WHERE scope = ?`, [scope])
  const initial = decode((await readRow())?.snapshot)
  const change = (transform: (current: CatalogSnapshot | undefined) => CatalogSnapshot | undefined) =>
    serializeWrite(async () => {
      const row = await readRow()
      if (ownerRevisions.get(owner) !== revision) throw new Error(tr("TestFlight 账号目录已清理，请重新加载"))
      const snapshot = transform(decode(row?.snapshot))
      if (!snapshot) return false
      await (row
        ? db.execute(`UPDATE ${table} SET snapshot = ? WHERE scope = ? AND snapshot = ?`,
          [JSON.stringify(snapshot), scope, row.snapshot])
        : db.execute(`INSERT INTO ${table} (scope, snapshot) VALUES (?, ?) ON CONFLICT(scope) DO NOTHING`,
          [scope, JSON.stringify(snapshot)]))
      return true
    })
  return {
    read: () => initial,
    write: (snapshot: CatalogIndex, assertCurrent: () => void) => change(current => {
      assertCurrent()
      if ((current?.indexRevision ?? 0) !== (initial?.indexRevision ?? 0)) return
      const baseline = new Map(initial?.entries.map(entry => [entry.id, entry]))
      const staged = new Map(current?.entries.map(entry => [entry.id, entry]))
      const entries = snapshot.entries.map(entry => {
        const previous = staged.get(entry.id)
        const before = baseline.get(entry.id)
        staged.delete(entry.id)
        const retained = previous && entry.apps === before?.apps ? { ...entry, apps: previous.apps } : entry
        const previousBuilds = previous?.apps.flatMap(app => app.latest ? [app.latest] : []) ?? []
        return withBuilds(retained, [...(previous?.builds ?? []), ...previousBuilds])
      })
      entries.push(...[...staged.values()].filter(entry => entry.listed === false))
      return { ...snapshot, format: 1, indexRevision: (current?.indexRevision ?? 0) + 1, entries }
    }),
    mergeDetails: (details: { id: string; apps: TestFlightApp[]; build: TestFlightBuild }[], assertCurrent: () => void) => change(current => {
      assertCurrent()
      const entries = new Map(current?.entries.map(entry => [entry.id, entry]))
      for (const { id, apps, build } of details) {
        const previous = entries.get(id)
        const reuse = previous?.apps.some(app => app.platform.toLowerCase() === "ios") &&
          ((current?.indexRevision ?? 0) !== (initial?.indexRevision ?? 0) || !apps.some(app => app.latest?.id === build.id))
        const entry = previous ? {
          ...previous, apps: reuse ? previous.apps : apps,
        } : { id, etag: null, apps, listed: false as const }
        entries.set(id, withBuilds(entry, [...(entry.builds ?? []), build]))
      }
      return { etag: null, format: 1, indexRevision: 0, ...current, entries: [...entries.values()] }
    }),
  }
}

/** Delete this identity's canonical JSON scopes in every environment, without LIKE wildcards. */
export const removeCatalogs = (accountId: string, dsId: string) => {
  const owner = ownerKey(accountId, dsId)
  ownerRevisions.set(owner, (ownerRevisions.get(owner) ?? 0) + 1)
  const prefix = `${owner.slice(0, -1)},`
  return serializeWrite(async () => {
    const db = await getDB()
    await db.execute(`CREATE TABLE IF NOT EXISTS ${table} (
      scope TEXT PRIMARY KEY NOT NULL,
      snapshot TEXT NOT NULL
    )`)
    await db.execute(`DELETE FROM ${table} WHERE substr(scope, 1, length(?)) = ?`, [prefix, prefix])
  })
}
