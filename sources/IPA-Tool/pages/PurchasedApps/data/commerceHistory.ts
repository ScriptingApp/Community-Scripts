import { readPurchasedCommerceYears, writePurchasedSnapshots, type PurchasedCommerceItem, type PurchasedCommerceYears } from "../../../modules/PurchasedAppsCache"
import { syncCommercePurchaseHistory } from "../../../services/api"
import type { captureCacheWrite } from "../../../utils/cacheWriteScope"

type WriteScope = {
  cacheWrite: ReturnType<typeof captureCacheWrite>
  isCurrent: () => boolean
}
type RefreshOptions = WriteScope & Pick<Parameters<typeof syncCommercePurchaseHistory>[2],
  "earliestYear" | "confirmedEarliestYear" | "onProgress" | "signal">

/** 每年独立落盘供续接，只在整轮成功时交付新的 Commerce 快照。 */
export const createCommerceHistory = (account: string, country: string) => {
  let saved: PurchasedCommerceYears = new Map()
  let discardedYears: number[] = []
  let initialRead: Promise<typeof saved> | undefined
  let writes = Promise.resolve()

  const read = () => initialRead ??= readPurchasedCommerceYears(account, country).then(result => {
    discardedYears = result.discardedYears
    saved = result.years
    return saved
  }).catch(() => {
    initialRead = undefined
    return saved
  })

  const queueWrite = (operation: () => Promise<void>) => {
    const task = writes.then(operation)
    writes = task.catch(() => undefined)
    return task
  }

  const refresh = async ({ cacheWrite, isCurrent, signal, ...options }: RefreshOptions) => {
    await read()
    const canWrite = () => !signal.aborted && isCurrent() && cacheWrite.isCurrent()
    if (!canWrite()) return saved
    await syncCommercePurchaseHistory(account, country, {
      ...options,
      signal,
      discardedYears: Promise.resolve(discardedYears),
      saveYear: (year, items) => queueWrite(async () => {
        signal.throwIfAborted()
        const previous = saved.get(year)
        let next: PurchasedCommerceItem[] = []
        await Thread.runInBackground(() => {
          const byId = new Map(previous?.map(item => [item.id, item]))
          next = items.map(item => byId.get(item.id) ?? { ...item, commerceYear: year })
        })
        const written = await cacheWrite.write(() => writePurchasedSnapshots(
          account, country, { commerce: [[year, next]] }, canWrite,
        ))
        if (!written) throw new Error("COMMERCE_PURCHASE_CACHE_WRITE_SKIPPED")
        discardedYears = discardedYears.filter(value => value !== year)
        saved = new Map(saved).set(year, next)
      }),
    })
    return saved
  }

  const saveDetails = (years: Set<number>, { cacheWrite, isCurrent }: WriteScope) => queueWrite(async () => {
    const commerce: [number, PurchasedCommerceItem[]][] = []
    for (const year of years) {
      const items = saved.get(year)
      if (items) commerce.push([year, items])
    }
    if (!commerce.length) return
    await cacheWrite.write(() => writePurchasedSnapshots(account, country, { commerce }, isCurrent))
  })

  return { read, refresh, saveDetails }
}
