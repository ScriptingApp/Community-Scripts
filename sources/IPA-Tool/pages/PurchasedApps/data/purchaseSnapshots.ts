import type { PurchasedCommerceYears } from "../../../modules/PurchasedAppsCache"
import type { PurchasedAppItem } from "../model/types"

const purchaseTime = (item: PurchasedAppItem) => item.purchaseDate?.getTime() ?? 0

/** DAAP 只比较原来的顺序及非空版本，继续复用已补齐的卡片。 */
export const reconcileDaap = (previous: PurchasedAppItem[] | undefined, latest: PurchasedAppItem[]) => {
  if (!previous) return latest
  if (latest.length === previous.length && latest.every((item, index) =>
    item.id === previous[index].id && (!item.version || item.version === previous[index].version))) return previous

  const byId = new Map(previous.map(item => [item.id, item]))
  return latest.map(item => {
    const cached = byId.get(item.id)
    if (!cached) return item
    if (!item.version || item.version === cached.version) return cached
    return { ...cached, version: item.version, externalVersionId: undefined }
  })
}

/** DAAP 已按购买日期从新到旧排列。 */
export const earliestPurchaseYear = (items?: PurchasedAppItem[]) => {
  if (!items) return
  for (let index = items.length - 1; index >= 0; index--) {
    const year = items[index].purchaseDate?.getFullYear()
    if (year !== undefined && Number.isFinite(year)) return year
  }
}

/** 按日期插入 Commerce 独有项，不改动 DAAP 相对顺序或未变化的卡片引用。 */
export const mergePurchasedSnapshots = (
  daap: PurchasedAppItem[],
  commerce: PurchasedCommerceYears | undefined,
  previous: PurchasedAppItem[] | undefined,
) => {
  if (!commerce?.size) return daap
  const ids = new Set(daap.map(item => item.id))
  const additions: PurchasedAppItem[] = []
  for (const [, items] of Array.from(commerce).sort(([left], [right]) => right - left)) {
    for (const item of items) {
      if (ids.has(item.id)) continue
      ids.add(item.id)
      additions.push(item)
    }
  }
  if (!additions.length) return daap

  additions.sort((left, right) => purchaseTime(right) - purchaseTime(left))
  const next: PurchasedAppItem[] = []
  let index = 0
  for (const item of daap) {
    const time = purchaseTime(item)
    while (index < additions.length && purchaseTime(additions[index]) > time) next.push(additions[index++])
    next.push(item)
  }
  while (index < additions.length) next.push(additions[index++])
  return previous?.length === next.length && next.every((item, index) => item === previous[index]) ? previous : next
}
