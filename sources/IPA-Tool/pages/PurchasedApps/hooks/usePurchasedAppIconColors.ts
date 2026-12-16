import { useEffect } from "scripting"
import { loadCachedAppIconColors } from "../../../hooks"
import { pickAppIconBackgroundColor } from "../../../components/AppIconStyle"
import type { PurchasedAppItem, UpdatePurchasedApp } from "../model/types"

/** 缺少主色时复用图标缓存完成取色，并把结果写回唯一源数据。 */
export function usePurchasedAppIconColors(
  item: PurchasedAppItem,
  updateItem: UpdatePurchasedApp,
) {
  useEffect(() => {
    if (!item.icon || item.dominantColor !== undefined) return

    let active = true
    loadCachedAppIconColors(item.icon).then(dominantColors => {
      if (!active) return
      updateItem(item.id, {
        dominantColor: pickAppIconBackgroundColor(dominantColors),
      })
    }).catch(() => {
      if (!active) return
      updateItem(item.id, { dominantColor: null })
    })

    return () => {
      active = false
    }
  }, [item.id, item.icon, item.dominantColor, updateItem])
}
