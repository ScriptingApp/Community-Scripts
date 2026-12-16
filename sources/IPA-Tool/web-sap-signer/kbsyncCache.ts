import { AppResources } from "../constants/AppResources"

const MAX_CACHE_SIZE = 50
type KBSyncCacheData = Record<string, string>

// 调用方传入规范化后的 GUID 和十进制 DSID。
const getCacheKey = (guid: string, dsid: string) => `${guid}:${dsid}`

const kbsyncCache = {
  get(guid: string, dsid: string): string | null {
    const cache = Storage.get<KBSyncCacheData>(AppResources.kbsyncCache) ?? {}
    return cache[getCacheKey(guid, dsid)] ?? null
  },

  set(guid: string, dsid: string, kbsync: string): void {
    const cache = Storage.get<KBSyncCacheData>(AppResources.kbsyncCache) ?? {}
    cache[getCacheKey(guid, dsid)] = kbsync
    while (Object.keys(cache).length > MAX_CACHE_SIZE) {
      delete cache[Object.keys(cache)[0]]
    }
    Storage.set(AppResources.kbsyncCache, cache)
  },
}

export default kbsyncCache
