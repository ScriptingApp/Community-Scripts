import type { AppSearchSuccess } from "../../../types/appStore"
import type { OwnedAppRecord } from "../../../services/appleStore/domains/PurchaseHistoryService"

/** 已购卡片在购买历史字段之外真正需要补充的字段。 */
export type PurchasedAppCardFields = Pick<
  AppSearchSuccess,
  | "name"
  | "icon"
  | "category"
  | "version"
  | "size"
  | "price"
  | "averageUserRating"
  | "userRatingCount"
  | "externalVersionId"
>

/** 已购页唯一数据源：历史字段先到达，卡片字段随后按 App ID 补齐。 */
export type PurchasedAppItem = OwnedAppRecord
  & Partial<PurchasedAppCardFields>
  & { dominantColor?: RGBAColor | null }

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
