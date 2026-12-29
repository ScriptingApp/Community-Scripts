import type { AbortController } from "scripting"
import { AppResources } from "../constants/AppResources"
import { isAppLookupKind, type AppCardDetails } from "../types/appStore"
import { getDB } from "./AppDB"

const TABLE_NAME = AppResources.appCardCache
const CACHE_FORMAT = 1
const textFields = ["name", "icon", "category", "price"] as const
const numberFields = ["size", "averageUserRating", "userRatingCount"] as const
const cardFields = new Set(["format", "id", "lookupKind", ...textFields, ...numberFields])

let initPromise: Promise<void> | null = null

const normalizeCountry = (country: string) => country.trim().toUpperCase()

const cardDetails = (id: string, data: Partial<Record<keyof AppCardDetails, unknown>>): AppCardDetails => {
  const result: AppCardDetails = { id }
  for (const field of textFields) {
    const value = data[field]
    if (typeof value === "string" && value.trim()) result[field] = value
  }
  for (const field of numberFields) {
    const value = data[field]
    if (typeof value === "number" && Number.isFinite(value) && (field !== "size" || value > 0))
      result[field] = value
  }
  if (isAppLookupKind(data.lookupKind)) result.lookupKind = data.lookupKind
  return result
}

const decodeCard = (id: string, raw: string) => {
  try {
    const data = JSON.parse(raw)
    if (data?.format !== CACHE_FORMAT || data.id !== id || Object.keys(data).some(field => !cardFields.has(field)))
      return
    return cardDetails(id, data)
  } catch {
    return undefined
  }
}

/** 初始化 App 卡片缓存表。 */
const initialize = () => initPromise ??= getDB().then(db => db.execute(`CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
  app_id TEXT NOT NULL,
  country TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (app_id, country)
)`)).catch(error => {
  initPromise = null
  throw error
})

/** 按地区批量读取商店卡片资料，不复用旧格式。 */
export const getAppCardCache = async (appIds: readonly string[], country: string) => {
  const cards = new Map<string, AppCardDetails>()
  if (!appIds.length || !country.trim()) return cards
  await initialize()
  const db = await getDB()
  const rows = await db.fetchAll<{ app_id: string; data: string }>(
    `SELECT app_id, data FROM ${TABLE_NAME}
      WHERE country = ? AND app_id IN (SELECT value FROM json_each(?))`,
    [normalizeCountry(country), JSON.stringify(appIds)],
  )
  for (const row of rows) {
    const card = decodeCard(row.app_id, row.data)
    if (card) cards.set(card.id, card)
  }
  return cards
}

const stored = `${TABLE_NAME}.data`
const allowedKeys = Array.from(cardFields, field => `'${field}'`).join(", ")
const added = `SELECT json_group_object(key, value) FROM json_each(excluded.data)
  WHERE json_extract(${stored}, '$.' || key) IS NULL
    OR (key = 'lookupKind' AND json_extract(${stored}, '$.lookupKind') = 'unknown'
      AND value IN ('software', 'mac-software'))`
const upsertData = `CASE
  WHEN NOT json_valid(${stored}) THEN excluded.data
  WHEN json_extract(${stored}, '$.format') IS NOT ${CACHE_FORMAT}
    OR json_extract(${stored}, '$.id') IS NOT excluded.app_id
    OR EXISTS (SELECT 1 FROM json_each(${stored}) WHERE key NOT IN (${allowedKeys}))
    THEN excluded.data
  ELSE json_patch(${stored}, (${added}))
END`
const upsert = `INSERT INTO ${TABLE_NAME} (app_id, country, data, updated_at)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(app_id, country) DO UPDATE SET data = ${upsertData}, updated_at = excluded.updated_at
  WHERE ${stored} IS NOT ${upsertData}`

/** 批量补充共享资料，不写入版本，也不以空值或未知类型覆盖已确认的信息。 */
export const putAppCardCache = async (
  cards: readonly AppCardDetails[],
  country: string,
  signal?: AbortController["signal"],
) => {
  const normalizedCountry = normalizeCountry(country)
  if (!cards.length || !normalizedCountry) return
  await initialize()
  const db = await getDB()
  const timestamp = Date.now()
  const steps = cards.map(card => ({
    sql: upsert,
    args: [card.id, normalizedCountry, JSON.stringify({ format: CACHE_FORMAT, ...cardDetails(card.id, card) }), timestamp],
  }))
  signal?.throwIfAborted()
  if (steps.length === 1) await db.execute(upsert, steps[0].args)
  else await db.transaction(steps)
}
