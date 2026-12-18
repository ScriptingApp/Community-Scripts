import type { PurchasedAppItem } from "../../../modules/PurchasedAppsCache"
export type { PurchasedAppCardFields, PurchasedAppItem } from "../../../modules/PurchasedAppsCache"

export type PurchasedAppPatch = Partial<Omit<PurchasedAppItem, "id">>
export type UpdatePurchasedApp = (
  appId: string,
  patch: PurchasedAppPatch,
) => void

export type RegisterPurchasedAppUpdate = (
  appId: string,
  listener: () => void,
) => () => void

/** 卡片内容和滚动目标使用的动态标识。 */
export const purchasedCardKey = (item: PurchasedAppItem) =>
  `${item.id}:${item.userRatingCount ?? "pending"}`

/** icon 由卡片接口与其他展示字段一同返回，可作为卡片字段是否完整的标记。 */
export const hasPurchasedCardData = (
  item: PurchasedAppItem,
) => item.icon !== undefined

export type PurchaseHistoryStatus = "loading" | "ready" | "empty" | "error" | "unauthenticated"
