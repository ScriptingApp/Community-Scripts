import { AuthService } from "../appleStore/domains/AuthService"
import { StoreService } from "../appleStore/domains/StoreService"
import type { OwnedAppRecord } from "../appleStore/types"
import { readPurchasedCommerceFirstId, readPurchasedCommerceIndex } from "../../modules/PurchasedAppsCache"
import { storeIdToCode } from "../../utils/countries"
import { storeAccountRevision, storefrontCode } from "../appleStore/runtime/storeAccounts"
import type { AbortSignal } from "scripting"
import { tr } from "../../localization"

export type PurchaseHistoryResult = {
  apps: OwnedAppRecord[]
  country: string
}

type CommercePurchaseSync = {
  earliestYear?: number
  confirmedEarliestYear: Promise<number | undefined>
  discardedYears: Promise<readonly number[]>
  saveYear: (year: number, items: OwnedAppRecord[], isNewYear: boolean) => Promise<void>
  onProgress: (completed: number, total: number) => void
  signal: AbortSignal
}

/** 查询当前账号的全部购买历史。 */
export const queryPurchaseHistory = async (
  signal?: AbortSignal,
): Promise<PurchaseHistoryResult> => {
  const account = await AuthService.login()
  const country = storeIdToCode(storefrontCode(account.storefrontId))
  if (!country) throw new Error(tr("无法识别当前 Apple 账号的商店地区"))
  return { apps: await StoreService.queryPurchasedApps(account, signal), country }
}

type ReadCommercePage = ReturnType<typeof StoreService.createCommercePurchaseReader>
const commerceYearConcurrency = 5
const firstCommerceYear = 2008

const readCommerceYear = async (
  readPage: ReadCommercePage,
  year: number,
  canReuseFirstId?: (id: string | null) => Promise<boolean>,
): Promise<OwnedAppRecord[] | undefined> => {
  const orders = new Set<string>()
  const apps = new Map<string, OwnedAppRecord>()
  for (let page = 1; page <= 1000; page++) {
    const result = await readPage(year, page)
    const advances = !result.orders.length || result.orders.some(order => !orders.has(order))
    if (!advances) throw new Error("COMMERCE_PURCHASE_PAGINATION_STALLED")

    const first = result.apps[0]
    if (!apps.size && canReuseFirstId && (first || result.complete) && await canReuseFirstId(first?.id ?? null)) return
    for (const app of result.apps) {
      if (!apps.has(app.id)) apps.set(app.id, app)
    }
    if (result.complete) return Array.from(apps.values())
    for (const order of result.orders) orders.add(order)
  }
  throw new Error("COMMERCE_PURCHASE_PAGE_LIMIT")
}

/** 按 DAAP 范围同步缺年，同轮补回后台校验丢弃的年份。 */
export const syncCommercePurchaseHistory = async (
  account: string,
  country: string,
  { earliestYear, confirmedEarliestYear, discardedYears, saveYear, onProgress, signal }: CommercePurchaseSync,
) => {
  const currentYear = new Date().getFullYear()
  const clampYear = (year: number) => Math.min(currentYear, Math.max(firstCommerceYear, year))
  let firstYear = earliestYear === undefined ? undefined : clampYear(earliestYear)
  const revision = storeAccountRevision()
  const assertCurrent = () => {
    signal.throwIfAborted()
    AuthService.assertActiveAccount(account, revision)
  }
  assertCurrent()
  const saved = await AuthService.login()
  assertCurrent()
  if (storeIdToCode(storefrontCode(saved.storefrontId)) !== country)
    throw new Error(tr("商店会话不可用，请重新登录"))

  const refreshing = AuthService.refreshCookie(account)
  void refreshing.catch(() => undefined)
  const indexedYears = await readPurchasedCommerceIndex(account, country, firstCommerceYear, currentYear)
  assertCurrent()
  const completedYears = new Map<number, "indexed" | "saved">()
  for (const year of indexedYears) completedYears.set(year, "indexed")
  let showingProgress = false
  let finished = false
  const publishProgress = () => {
    if (firstYear === undefined) return
    const total = currentYear - firstYear + 1
    let completed = 0
    for (const year of completedYears.keys()) {
      if (year >= firstYear) completed++
    }
    if (!showingProgress && completed === total) return
    showingProgress = true
    onProgress(completed, total)
  }
  const coverageUpdates = new Set<Promise<void>>()
  const trackCoverageUpdate = (update: Promise<void>) => {
    const pending = update.catch(() => undefined).finally(() => { coverageUpdates.delete(pending) })
    coverageUpdates.add(pending)
  }
  trackCoverageUpdate(confirmedEarliestYear.then(year => {
    if (year === undefined || finished || signal.aborted) return
    assertCurrent()
    const next = clampYear(year)
    if (firstYear === next) return
    firstYear = next
    publishProgress()
  }))
  trackCoverageUpdate(discardedYears.then(years => {
    if (!years.length || finished || signal.aborted) return
    assertCurrent()
    const start = firstYear ?? currentYear
    let changed = false
    for (const year of years) {
      if (completedYears.get(year) !== "indexed") continue
      completedYears.delete(year)
      changed ||= year >= start
    }
    if (changed) publishProgress()
  }))
  publishProgress()

  try {
    const current = await refreshing
    assertCurrent()
    const { Cookie: cookie, dsPersonId, storefrontId } = current
    if (!cookie || !dsPersonId || storeIdToCode(storefrontCode(storefrontId)) !== country)
      throw new Error(tr("商店会话不可用，请重新登录"))

    const syncYear = async (year: number, isNewYear: boolean) => {
      assertCurrent()
      const cachedFirstId = isNewYear ? undefined : await readPurchasedCommerceFirstId(account, country, year)
      assertCurrent()
      const canReuseFirstId = cachedFirstId === undefined ? undefined : async (id: string | null) =>
        cachedFirstId === id && !(await discardedYears).includes(year)
      const readPage = StoreService.createCommercePurchaseReader(current, cookie, signal, revision)
      const items = await readCommerceYear(readPage, year, canReuseFirstId)
      assertCurrent()
      if (!items) return
      await saveYear(year, items, isNewYear)
      assertCurrent()
      const newlyCompleted = !completedYears.has(year)
      completedYears.set(year, "saved")
      if (newlyCompleted && year >= (firstYear ?? currentYear)) publishProgress()
    }

    const batch = new Map<number, Promise<void>>()
    const fillBatch = () => {
      assertCurrent()
      const start = firstYear ?? currentYear
      for (let year = currentYear; year >= start && batch.size < commerceYearConcurrency; year--) {
        if (completedYears.has(year) || batch.has(year)) continue
        batch.set(year, syncYear(year, true))
      }
    }

    fillBatch()
    if (!batch.size) batch.set(currentYear, syncYear(currentYear, false))
    while (batch.size || coverageUpdates.size) {
      const updates = batch.size < commerceYearConcurrency ? coverageUpdates : []
      const results = batch.size
        ? await Promise.race([Promise.allSettled(batch.values()), ...updates])
        : await Promise.race(updates)
      const failure = results?.find(result => result.status === "rejected")
      if (failure) throw failure.reason
      if (results) batch.clear()
      fillBatch()
    }
  } finally {
    finished = true
  }
}
