import { AppResources } from "../constants/AppResources"
import type { OwnedAppRecord } from "../services/appleStore/types"
import { isAppLookupKind, type AppSearchSuccess } from "../types/appStore"

export type PurchasedAppCardFields = Pick<
  AppSearchSuccess,
  "name" | "icon" | "category" | "version" | "size" | "price"
  | "averageUserRating" | "userRatingCount" | "externalVersionId" | "lookupKind"
>
export type PurchasedAppItem = OwnedAppRecord & Partial<PurchasedAppCardFields>
export type PurchasedCommerceItem = PurchasedAppItem & { commerceYear: number }
export type PurchasedCommerceYears = ReadonlyMap<number, PurchasedCommerceItem[]>

type CommerceSnapshot = { years: PurchasedCommerceYears; discardedYears: number[] }
type CachedApp = Omit<PurchasedAppItem, "purchaseDate"> & { purchaseDate?: number }
type CacheRow = { payload: string }
type CommerceRow = CacheRow & { year: number }
type SnapshotChanges = {
  daap?: readonly PurchasedAppItem[]
  commerce?: Iterable<readonly [number, readonly PurchasedAppItem[]]>
}

const daapTable = AppResources.purchasedDaapCache
const commerceTable = AppResources.purchasedCommerceCache
let cacheDatabase: Promise<SQLite.Database> | undefined
const appIdPattern = /^\d+$/
const textFields = ["icon", "category", "price", "externalVersionId"] as const
const numberFields = ["size", "averageUserRating", "userRatingCount"] as const
const appFields = new Set<string>([
  "id", "bundleID", "name", "version", "purchaseDate", "lookupKind", ...textFields, ...numberFields,
])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value)

const getCacheDatabase = () => cacheDatabase ??= import("./AppDB").then(async ({ getDB }) => {
  const db = await getDB()
  await db.execute(`CREATE TABLE IF NOT EXISTS ${daapTable} (
    account TEXT NOT NULL,
    country TEXT NOT NULL,
    payload TEXT NOT NULL,
    PRIMARY KEY (account, country)
  )`)
  await db.execute(`CREATE TABLE IF NOT EXISTS ${commerceTable} (
    account TEXT NOT NULL,
    country TEXT NOT NULL,
    year INTEGER NOT NULL,
    payload TEXT NOT NULL,
    PRIMARY KEY (account, country, year)
  )`)
  return db
}).catch(error => {
  cacheDatabase = undefined
  throw error
})

const isCachedApp = (value: unknown): value is CachedApp =>
  isRecord(value) && Object.keys(value).every(field => appFields.has(field))
  && typeof value.id === "string" && appIdPattern.test(value.id)
  && typeof value.bundleID === "string" && typeof value.name === "string"
  && typeof value.version === "string"
  && (value.lookupKind === undefined || isAppLookupKind(value.lookupKind))
  && (value.purchaseDate === undefined ||
    (typeof value.purchaseDate === "number" && Math.abs(value.purchaseDate) <= 8.64e15))
  && textFields.every(field => value[field] === undefined || typeof value[field] === "string")
  && numberFields.every(field => value[field] === undefined || Number.isFinite(value[field]))

const decodeItems = (payload: string): PurchasedAppItem[] | undefined => {
  let rows: unknown
  try {
    rows = JSON.parse(payload)
  } catch {
    return
  }
  if (!Array.isArray(rows)) return
  const items: PurchasedAppItem[] = []
  const seen = new Set<string>()
  for (const row of rows) {
    if (!isCachedApp(row) || seen.has(row.id)) return
    seen.add(row.id)
    const { purchaseDate, ...item } = row
    items.push({ ...item, purchaseDate: purchaseDate === undefined ? undefined : new Date(purchaseDate) })
  }
  return items
}

const encodeItems = (items: readonly PurchasedAppItem[]) =>
  JSON.stringify(items.map(item => {
    const { id, bundleID, name, version, purchaseDate, lookupKind } = item
    const row: CachedApp = { id, bundleID, name, version, lookupKind }
    const time = purchaseDate?.getTime()
    if (time !== undefined && Number.isFinite(time)) row.purchaseDate = time
    for (const field of textFields) {
      if (item[field] !== undefined) row[field] = item[field]
    }
    for (const field of numberFields) {
      if (Number.isFinite(item[field])) row[field] = item[field]
    }
    return row
  }))

/** 读取单个账号和地区的 DAAP 清单。 */
export const readPurchasedAppsSnapshot = async (account: string, country: string) => {
  if (!account || !country) return
  const db = await getCacheDatabase()
  const row = await db.fetchOne<CacheRow>(
    `SELECT payload FROM ${daapTable} WHERE account = ? AND country = ?`, [account, country],
  )
  if (!row) return
  let items: PurchasedAppItem[] | undefined
  await Thread.runInBackground(() => { items = decodeItems(row.payload) })
  return items
}

/** 只读已落盘的年份键，不读取清单正文。 */
export const readPurchasedCommerceIndex = async (account: string, country: string, firstYear: number, lastYear: number) => {
  const db = await getCacheDatabase()
  const rows = await db.fetchAll<{ year: number }>(
    `SELECT year FROM ${commerceTable} WHERE account = ? AND country = ? AND year BETWEEN ? AND ?`,
    [account, country, firstYear, lastYear],
  )
  return new Set(rows.map(({ year }) => year).filter(Number.isInteger))
}

/** 只读取指定年份首个 App ID；已确认的空年返回 null。 */
export const readPurchasedCommerceFirstId = async (account: string, country: string, year: number) => {
  const db = await getCacheDatabase()
  const row = await db.fetchOne<{ first_id: unknown }>(
    `SELECT CASE WHEN payload = '[]' THEN ''
      WHEN json_valid(payload) THEN json_extract(payload, '$[0].id') END AS first_id
      FROM ${commerceTable} WHERE account = ? AND country = ? AND year = ?`, [account, country, year],
  )
  const id = row?.first_id
  if (id === "") return null
  return typeof id === "string" && appIdPattern.test(id) ? id : undefined
}

/** 读取并校验 Commerce 清单，保留空年并返回未通过校验的年份。 */
export const readPurchasedCommerceYears = async (account: string, country: string): Promise<CommerceSnapshot> => {
  const years = new Map<number, PurchasedCommerceItem[]>()
  if (!account || !country) return { years, discardedYears: [] }
  const db = await getCacheDatabase()
  const rows = await db.fetchAll<CommerceRow>(
    `SELECT year, payload FROM ${commerceTable} WHERE account = ? AND country = ?`, [account, country],
  )
  if (!rows.length) return { years, discardedYears: [] }
  const invalid: CommerceRow[] = []
  await Thread.runInBackground(() => {
    for (const { year, payload } of rows) {
      const items = decodeItems(payload)
      if (items) {
        years.set(year, items.map(item => Object.assign(item, { commerceYear: year })))
        continue
      }
      invalid.push({ year, payload })
    }
  })
  if (invalid.length) await db.transaction(invalid.map(({ year, payload }) => ({
    sql: `DELETE FROM ${commerceTable} WHERE account = ? AND country = ? AND year = ? AND payload = ?`,
    args: [account, country, year, payload],
  })))
  return { years, discardedYears: invalid.map(({ year }) => year) }
}

/** 只覆盖传入的 DAAP 清单或 Commerce 年份；会话失效后不提交。 */
export const writePurchasedSnapshots = async (
  account: string, country: string, { daap, commerce }: SnapshotChanges, canWrite?: () => boolean,
) => {
  const steps: SQLite.TransactionStep[] = []
  await Thread.runInBackground(() => {
    if (daap) steps.push({
      sql: `INSERT INTO ${daapTable} (account, country, payload) VALUES (?, ?, ?)
        ON CONFLICT (account, country) DO UPDATE SET payload = excluded.payload`,
      args: [account, country, encodeItems(daap)],
    })
    for (const [year, items] of commerce ?? []) steps.push({
      sql: `INSERT INTO ${commerceTable} (account, country, year, payload) VALUES (?, ?, ?, ?)
        ON CONFLICT (account, country, year) DO UPDATE SET payload = excluded.payload`,
      args: [account, country, year, encodeItems(items)],
    })
  })
  if (!steps.length) return false
  const db = await getCacheDatabase()
  if (canWrite && !canWrite()) return false
  const [first] = steps
  if (steps.length === 1) await db.execute(first.sql, first.args ?? undefined)
  else await db.transaction(steps)
  return true
}

/** 清除被删除账号的两个缓存，不影响同库其他账号和资源。 */
export const removePurchasedAppsSnapshots = async (account: string) => {
  const db = await getCacheDatabase()
  await db.transaction([
    { sql: `DELETE FROM ${daapTable} WHERE account = ?`, args: [account] },
    { sql: `DELETE FROM ${commerceTable} WHERE account = ?`, args: [account] },
  ])
}
