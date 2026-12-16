import { useCallback, useEffect, useState } from "scripting"
import { searchHistory, type Entry } from "../store/searchHistoryStore"

export const useSearchHistory = (submittedQuery: string) => {
  const [items, setItems] = useState<Entry[]>(() => searchHistory.getAll())

  useEffect(() => {
    if (!submittedQuery) return
    setItems(searchHistory.add(submittedQuery))
  }, [submittedQuery])

  const remove = useCallback((query: string) => {
    setItems(searchHistory.remove(query))
  }, [])

  const clear = useCallback(() => {
    setItems(searchHistory.clear())
  }, [])

  return { items, remove, clear }
}
