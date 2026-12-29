import { AppGroupFiles } from "../../../constants/AppResources"
import { ipaToolAppGroupPath } from "../../../utils/paths/appGroupPaths"

const PATH = ipaToolAppGroupPath(AppGroupFiles.searchHistory)

type CacheEntry = [string, number]

export interface Entry {
  id: string
  query: string
}

const capacity = 20
let cache: Map<string, number> | undefined

const isCacheEntry = (entry: unknown): entry is CacheEntry => {
  if (!Array.isArray(entry) || entry.length !== 2) return false
  const [query, count] = entry
  return typeof query === "string" && query.length > 0 && query === query.trim() &&
    Number.isSafeInteger(count) && count > 0
}

const readHistory = (): CacheEntry[] => {
  try {
    if (!FileManager.existsSync(PATH)) return []
    const data: unknown = JSON.parse(FileManager.readAsStringSync(PATH) || "null")
    if (!Array.isArray(data) || !data.every(isCacheEntry)) return []
    if (new Set(data.map(([query]) => query)).size !== data.length) return []
    return data.slice(-capacity)
  } catch {
    return []
  }
}

const getCache = () => cache ??= new Map(readHistory())

const getAll = (): Entry[] => Array.from(getCache().keys(), query => ({ id: query, query })).reverse()

const persist = (entries: Map<string, number>) => {
  try {
    FileManager.writeAsStringSync(PATH, JSON.stringify([...entries]))
  } catch { /* ignore */ }
  return getAll()
}

export const searchHistory = {
  getAll,
  add: (query: string) => {
    const key = query.trim()
    if (!key) return getAll()
    const entries = getCache()
    const count = entries.get(key) ?? 0
    entries.delete(key)
    entries.set(key, count + 1)
    const oldest = entries.keys().next()
    if (entries.size > capacity && !oldest.done) entries.delete(oldest.value)
    return persist(entries)
  },
  remove: (query: string) => {
    const entries = getCache()
    entries.delete(query)
    return persist(entries)
  },
  clear: () => persist(cache = new Map()),
}
