import { useMemo } from "scripting"
import { useSubmittedListSearch } from "../../../hooks/useSubmittedListSearch"
import type { PurchasedAppItem } from "../model/types"
import { tr } from "../../../localization"

const matchesHistoryFields = (item: PurchasedAppItem, keyword: string) => {
  return String(item.id ?? "").toLocaleLowerCase().includes(keyword)
    || String(item.name ?? "").toLocaleLowerCase().includes(keyword)
    || String(item.bundleID ?? "").toLocaleLowerCase().includes(keyword)
    || String(item.version ?? "").toLocaleLowerCase().includes(keyword)
}

/** 只保存搜索条件，展示数据始终从唯一源数组派生。 */
export function usePurchasedAppsSearch(items: PurchasedAppItem[]) {
  const { keyword, searchProps } = useSubmittedListSearch(tr("搜索名称、App ID 或版本"))

  const filteredItems = useMemo(() => {
    const term = keyword.toLocaleLowerCase()
    return term ? items.filter(item => matchesHistoryFields(item, term)) : items
  }, [items, keyword])

  return { keyword, searchProps, items: filteredItems }
}
