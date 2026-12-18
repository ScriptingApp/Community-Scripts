import { AppResources } from "../constants/AppResources"
import type { OwnedAppRecord } from "../services/appleStore/domains/PurchaseHistoryService"
import type { AppSearchSuccess } from "../types/appStore"

export type PurchasedAppCardFields = Pick<
  AppSearchSuccess,
  "name" | "icon" | "category" | "version" | "size" | "price"
  | "averageUserRating" | "userRatingCount" | "externalVersionId"
>
export type PurchasedAppItem = OwnedAppRecord & Partial<PurchasedAppCardFields>

type CachedApp = Omit<PurchasedAppItem, "purchaseDate"> & { purchaseDate?: number }

const key = AppResources.purchasedAppsSnapshot
const textFields = ["icon", "category", "price", "externalVersionId"] as const
const numberFields = ["size", "averageUserRating", "userRatingCount"] as const
const appFields = new Set<string>([
  "id", "bundleID", "name", "version", "purchaseDate", ...textFields, ...numberFields,
])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value)

const readSnapshots = () => {
  const saved = Storage.get<unknown>(key)
  return isRecord(saved) ? saved : {}
}

const accountSnapshots = (saved: Record<string, unknown>, account: string) => {
  const entry = Object.hasOwn(saved, account) ? saved[account] : undefined
  return isRecord(entry) ? entry : {}
}

const isCachedApp = (value: unknown): value is CachedApp =>
  isRecord(value) && Object.keys(value).every(field => appFields.has(field))
  && typeof value.id === "string" && /^\d+$/.test(value.id)
  && typeof value.bundleID === "string" && typeof value.name === "string"
  && typeof value.version === "string"
  && (value.purchaseDate === undefined ||
    (typeof value.purchaseDate === "number" && Math.abs(value.purchaseDate) <= 8.64e15))
  && textFields.every(field => value[field] === undefined || typeof value[field] === "string")
  && numberFields.every(field => value[field] === undefined || Number.isFinite(value[field]))

export const readPurchasedAppsSnapshot = (account: string, country: string): PurchasedAppItem[] | undefined => {
  if (!account || !country) return
  const regions = accountSnapshots(readSnapshots(), account)
  const items = Object.hasOwn(regions, country) ? regions[country] : undefined
  if (!Array.isArray(items) || !items.every(isCachedApp)) return
  if (new Set(items.map(item => item.id)).size !== items.length) return
  return items.map(({ purchaseDate, ...item }) => ({
    ...item,
    purchaseDate: purchaseDate === undefined ? undefined : new Date(purchaseDate),
  }))
}

export const writePurchasedAppsSnapshot = (account: string, country: string, items: PurchasedAppItem[]) => {
  const saved = readSnapshots()
  const regions = accountSnapshots(saved, account)
  const snapshot = items.map(item => {
    const { id, bundleID, name, version, purchaseDate } = item
    const row: CachedApp = { id, bundleID, name, version }
    const time = purchaseDate?.getTime()
    if (time !== undefined && Number.isFinite(time)) row.purchaseDate = time
    for (const field of textFields) {
      if (item[field] !== undefined) row[field] = item[field]
    }
    for (const field of numberFields) {
      if (Number.isFinite(item[field])) row[field] = item[field]
    }
    return row
  })
  Storage.set(key, { ...saved, [account]: { ...regions, [country]: snapshot } })
}

export const removePurchasedAppsSnapshots = (account: string) => {
  const saved = readSnapshots()
  if (!Object.hasOwn(saved, account)) return
  const { [account]: removed, ...remaining } = saved
  if (Object.keys(remaining).length) Storage.set(key, remaining)
  else Storage.remove(key)
}
