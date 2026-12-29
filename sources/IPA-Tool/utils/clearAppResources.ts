import {
  AppResources,
  CacheCleanupGroups,
  DatabaseResourceOwners,
  ResettableResources,
} from "../constants/AppResources"
import type {
  AppDatabaseName,
  CacheCleanupGroup,
  CacheCleanupKind,
  RegisteredDatabaseResourceKey,
} from "../constants/AppResources"
import { getDB } from "../modules/AppDB"
import { getAppIconAssetDB } from "../modules/AppIconAssetDB"
import { databaseTableExists } from "../modules/DatabaseSchema"
import { withCacheCleanup } from "./cacheWriteScope"
import { clearLocalResource } from "./localAppResources"

type ResettableResourceKey = (typeof AppResources)[(typeof ResettableResources)[number]]

const getResourceDatabase = (databaseName: AppDatabaseName) => {
  switch (databaseName) {
    case "apps":
      return getDB()
    case "icons":
      return getAppIconAssetDB()
  }
}

const clearDatabaseResource = async (key: RegisteredDatabaseResourceKey) => {
  const databaseName = DatabaseResourceOwners[key]
  const db = await getResourceDatabase(databaseName)
  if (!await databaseTableExists(db, key)) return

  await db.execute(`DELETE FROM ${key}`)
}

const isDatabaseResource = (
  key: ResettableResourceKey,
): key is Extract<ResettableResourceKey, RegisteredDatabaseResourceKey> => Object.hasOwn(DatabaseResourceOwners, key)

const clearResource = async (key: ResettableResourceKey) => {
  if (isDatabaseResource(key)) {
    await clearDatabaseResource(key)
    return
  }

  clearLocalResource(key)
}

/** 按资源 key 前缀清理全部登记的可重置本地资源。 */
export const clearResettableResources = async () => {
  // 保持极简的遍历即可，因为底层 API 均有良好的静默容错机制
  for (const name of ResettableResources) {
    await clearResource(AppResources[name])
  }
}

export type CacheCleanupCount =
  | { id: "icons" | "appCards"; count: number }
  | { id: "purchased"; accounts: number; apps: number }
  | { id: "versions"; ios: number; tv: number }
  | { id: CacheCleanupKind; unavailable: true }

const cacheGroups = (id?: CacheCleanupKind) =>
  id === undefined ? CacheCleanupGroups : CacheCleanupGroups.filter(group => group.id === id)

const countRows = async (key: RegisteredDatabaseResourceKey, column = "*") => {
  const db = await getResourceDatabase(DatabaseResourceOwners[key])
  if (!await databaseTableExists(db, key)) return 0
  const row = await db.fetchOne<{ count: number }>(`SELECT COUNT(${column}) AS count FROM ${key}`)
  return row?.count ?? 0
}

const countPurchases = async (resources: Extract<CacheCleanupGroup, { id: "purchased" }>["resources"]) => {
  const tables = resources.map(name => AppResources[name])
  const db = await getResourceDatabase(DatabaseResourceOwners[tables[0]])
  const sources = await Promise.all(tables.map(async table =>
    await databaseTableExists(db, table) ? `SELECT account, payload FROM ${table}` : ""))
  const snapshots = sources.filter(Boolean).join(" UNION ALL ")
  if (!snapshots) return { accounts: 0, apps: 0 }
  const counts = await db.fetchOne<{ accounts: number; apps: number }>(`
    SELECT COUNT(DISTINCT cached.account) AS accounts,
           COUNT(DISTINCT CASE WHEN app.type = 'object' THEN json_extract(app.value, '$.id') END) AS apps
    FROM (${snapshots}) AS cached
    LEFT JOIN json_each(CASE
      WHEN NOT json_valid(cached.payload) THEN '[]'
      WHEN json_type(cached.payload) = 'array' THEN cached.payload
      ELSE '[]'
    END) AS app ON 1
  `)
  return counts ?? { accounts: 0, apps: 0 }
}

const countCacheGroup = async ({ id, resources }: CacheCleanupGroup): Promise<CacheCleanupCount> => {
  switch (id) {
    case "icons":
      return { id, count: await countRows(AppResources[resources[0]], "image") }
    case "purchased":
      return { id, ...await countPurchases(resources) }
    case "versions": {
      const [ios, tv] = await Promise.all(resources.map(name => countRows(AppResources[name])))
      return { id, ios, tv }
    }
    case "appCards":
      return { id, count: await countRows(AppResources[resources[0]]) }
  }
}

/** 只统计白名单；单组查询失败不影响其他组，也不影响清理权限。 */
export const readCacheCleanupCounts = (id?: CacheCleanupKind) => Promise.all(cacheGroups(id).map(group =>
  countCacheGroup(group).catch(() => ({ id: group.id, unavailable: true } as const)),
))

const deleteCacheTables = async (database: AppDatabaseName, tables: readonly RegisteredDatabaseResourceKey[]) => {
  const db = await getResourceDatabase(database)
  const existing = await Promise.all(tables.map(async table => await databaseTableExists(db, table) ? table : undefined))
  const steps = existing.flatMap(table => table ? [{ sql: `DELETE FROM ${table}` }] : [])
  if (!steps.length) return
  await db.transaction(steps)
  if (database === "icons") await db.execute("VACUUM").catch(() => undefined)
}

/** 只清登记的缓存分组；同一数据库的删除合为一次事务，和完整重置无关。 */
export const clearRegisteredCaches = (id?: CacheCleanupKind) => {
  const groups = cacheGroups(id)
  const byDatabase = new Map<AppDatabaseName, RegisteredDatabaseResourceKey[]>()
  for (const group of groups) {
    for (const name of group.resources) {
      const table = AppResources[name]
      const database = DatabaseResourceOwners[table]
      const tables = byDatabase.get(database) ?? []
      tables.push(table)
      byDatabase.set(database, tables)
    }
  }
  return withCacheCleanup(groups.map(group => group.id), async () => {
    for (const [database, tables] of byDatabase) await deleteCacheTables(database, tables)
  })
}
