import type { PurchasedAppItem } from "./types"
import { getAppLanguage } from "../../../localization"

export type PurchasedDateOption = {
  key: string
  label: string
  index: number
  appId: string
}

/** 按列表顺序生成月份与该月份首个元素索引。 */
export function createPurchasedDateOptions(items: PurchasedAppItem[]) {
  const options = new Map<string, PurchasedDateOption>()

  items.forEach((item, index) => {
    const date = item.purchaseDate
    if (!date || Number.isNaN(date.getTime())) return

    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const key = `${year}-${month}`
    if (!options.has(key)) {
      options.set(key, {
        key,
        label: date.toLocaleDateString(getAppLanguage(), { year: "numeric", month: "long" }),
        index,
        appId: item.id,
      })
    }
  })

  return Array.from(options.values())
}
