import { AppResources } from "../constants/AppResources"
import { isAppLookupKind, type AppSearchSuccess } from "../types/appStore"
import { getDB } from "./AppDB"
import { tr } from "../localization"

const TABLE_NAME = AppResources.appCardCache

let initPromise: Promise<void> | null = null

type AppCardCacheRow = {
  app_id: string
  country: string
  data: string
}

const normalizeCountry = (country: string) => country.trim().toUpperCase()

/** 初始化 App 卡片缓存表。 */
const initialize = () => {
  if (!initPromise) {
    initPromise = Promise.try(async () => {
      const db = await getDB()
      await db.execute(`CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
        app_id TEXT NOT NULL,
        country TEXT NOT NULL,
        data TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (app_id, country)
      )`)
    })
  }
  return initPromise
}

/** 按 App ID 和国家单条读取卡片数据，损坏记录会被自动删除。 */
export const getAppCardCache = async (
  appId: string,
  country: string,
): Promise<AppSearchSuccess | null> => {
  await initialize()
  const db = await getDB()
  const normalizedCountry = normalizeCountry(country)
  const row = await db.fetchOne<AppCardCacheRow>(
    `SELECT app_id, country, data FROM ${TABLE_NAME}
      WHERE app_id = ? AND country = ?`,
    [appId, normalizedCountry],
  )
  if (!row?.data) return null

  try {
    const data = JSON.parse(row.data) as AppSearchSuccess
    if (!data || String(data.id) !== appId || (data.lookupKind !== undefined && !isAppLookupKind(data.lookupKind)))
      throw new Error(tr("无效的 App 卡片缓存"))
    return data
  } catch {
    await db.execute(
      `DELETE FROM ${TABLE_NAME} WHERE app_id = ? AND country = ?`,
      [appId, normalizedCountry],
    )
    return null
  }
}

/** 写入新卡片；已有卡片只更新 Lookup 类型。 */
export const putAppCardCache = async (
  data: AppSearchSuccess,
  country: string,
) => {
  await initialize()
  const db = await getDB()
  const appId = String(data.id)
  const normalizedCountry = normalizeCountry(country)
  const conflict = data.lookupKind === undefined ? "DO NOTHING" :
    `DO UPDATE SET data = json_set(${TABLE_NAME}.data, '$.lookupKind', json_extract(excluded.data, '$.lookupKind'))
      WHERE json_extract(${TABLE_NAME}.data, '$.lookupKind') IS NOT json_extract(excluded.data, '$.lookupKind')
        AND (json_extract(excluded.data, '$.lookupKind') <> 'unknown'
          OR json_extract(${TABLE_NAME}.data, '$.lookupKind') IS NULL)`
  await db.execute(
    `INSERT INTO ${TABLE_NAME} (app_id, country, data, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(app_id, country) ${conflict}`,
    [appId, normalizedCountry, JSON.stringify(data), Date.now()],
  )
}
