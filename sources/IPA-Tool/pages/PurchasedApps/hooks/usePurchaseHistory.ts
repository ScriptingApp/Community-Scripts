import { AbortController, useCallback, useEffect, useMemo, useRef, useState, type ScrollPhase } from "scripting"
import { getAuthStateSnapshot } from "../../../hooks/useAuth"
import { getCurrentTab, subscribeToTabs, Tab } from "../../../hooks/useTabs"
import { displayError } from "../../../localization/feedback"
import { readPurchasedAppsSnapshot, writePurchasedSnapshots, type PurchasedCommerceYears } from "../../../modules/PurchasedAppsCache"
import { queryPurchaseHistory } from "../../../services/api"
import { captureCacheWrite, onCacheCleanup } from "../../../utils/cacheWriteScope"
import { storeIdToCode } from "../../../utils/countries"
import { createCommerceHistory } from "../data/commerceHistory"
import { earliestPurchaseYear, mergePurchasedSnapshots, reconcileDaap } from "../data/purchaseSnapshots"
import type { PurchaseHistoryStatus, PurchasedAppItem } from "../model/types"
import { hideCommerceProgress, showCommerceProgress } from "./useCommerceProgress"

type Scope = {
  daap?: PurchasedAppItem[]
  commerce: ReturnType<typeof createCommerceHistory>
  commerceYears?: PurchasedCommerceYears
  commerceRequest?: AbortController
  progressOwner: symbol
  items?: PurchasedAppItem[]
  error: string
  snapshotRead: boolean
  loaded: boolean
  request?: AbortController
  pending?: PurchasedAppItem[] | string
  scrolling: boolean
  mounted: boolean
  cacheWrite: ReturnType<typeof captureCacheWrite>
  daapWrite: Promise<unknown>
  dirtyDaap: boolean
  dirtyCommerce: Set<number>
  saveTimer?: ReturnType<typeof setTimeout>
  refreshListeners: Set<(refreshing: boolean) => void>
}

const emptyItems: PurchasedAppItem[] = []
const cacheBatchMs = 250

/** 沿用原刷新时机；只有合并快照能提交到列表。 */
export const usePurchaseHistory = (account: string, country: string) => {
  const scope = useMemo<Scope>(() => ({
    commerce: createCommerceHistory(account, country),
    progressOwner: Symbol(),
    error: "",
    snapshotRead: false,
    loaded: false,
    scrolling: false,
    mounted: false,
    cacheWrite: captureCacheWrite("purchased"),
    daapWrite: Promise.resolve(),
    dirtyDaap: false,
    dirtyCommerce: new Set(),
    refreshListeners: new Set(),
  }), [account, country])
  const scopeRef = useRef(scope)
  scopeRef.current = scope
  const [, render] = useState(0)
  const publish = useCallback(() => {
    void withAnimation(() => render(value => value + 1))
  }, [])

  const isCurrent = useCallback(() => {
    if (scopeRef.current !== scope) return false
    const auth = getAuthStateSnapshot()
    return auth.account === account && (storeIdToCode(auth.storeFront) ?? "") === country
  }, [scope, account, country])

  const flushCache = useCallback(() => {
    if (scope.saveTimer === undefined) return
    clearTimeout(scope.saveTimer)
    scope.saveTimer = undefined
    const { daap, cacheWrite, dirtyDaap, dirtyCommerce } = scope
    scope.dirtyDaap = false
    scope.dirtyCommerce = new Set()
    if (!country || !isCurrent()) return
    if (daap && dirtyDaap) {
      scope.daapWrite = scope.daapWrite.then(() =>
        cacheWrite.write(() => writePurchasedSnapshots(account, country, { daap }, isCurrent)))
        .catch(() => undefined)
    }
    if (dirtyCommerce.size) void scope.commerce.saveDetails(dirtyCommerce, { cacheWrite, isCurrent }).catch(() => undefined)
  }, [scope, account, country, isCurrent])

  const scheduleCacheWrite = useCallback((item?: PurchasedAppItem) => {
    if (item?.commerceYear !== undefined) scope.dirtyCommerce.add(item.commerceYear)
    else scope.dirtyDaap = true
    scope.saveTimer ??= setTimeout(flushCache, cacheBatchMs)
  }, [scope, flushCache])

  const commitList = useCallback((items?: PurchasedAppItem[], error = "") => {
    if (scope.items === items && scope.error === error) return
    scope.items = items
    scope.error = error
    publish()
  }, [scope, publish])

  const applyPending = useCallback(() => {
    const pending = scope.pending
    if (pending === undefined || scope.scrolling || !isCurrent() || getCurrentTab() !== Tab.Purchased ||
      !scope.cacheWrite.isCurrent()) return
    scope.pending = undefined
    if (typeof pending === "string") commitList(undefined, pending)
    else commitList(pending)
  }, [scope, isCurrent, commitList])

  const stageList = useCallback(async () => {
    const { daap, commerceYears, items, cacheWrite } = scope
    if (!daap && !commerceYears?.size) return
    scope.pending = undefined
    const merge = () => mergePurchasedSnapshots(daap ?? emptyItems, commerceYears, items)
    let next: PurchasedAppItem[] | undefined
    if (commerceYears?.size) await Thread.runInBackground(() => {
      next = merge()
    })
    else next = merge()
    if (!next || (!daap && !next.length) || !scope.mounted || !isCurrent() || !cacheWrite.isCurrent() ||
      daap !== scope.daap || commerceYears !== scope.commerceYears || next === scope.items) return
    scope.pending = next
    applyPending()
  }, [scope, isCurrent, applyPending])

  const startCommerce = useCallback((confirmedEarliestYear: Promise<number | undefined>) => {
    if (!country || scope.commerceRequest) return
    const controller = new AbortController()
    scope.commerceRequest = controller
    const { cacheWrite, progressOwner } = scope
    hideCommerceProgress(progressOwner, true)
    const active = () => !controller.signal.aborted && isCurrent() && cacheWrite.isCurrent()
    void scope.commerce.refresh({
      signal: controller.signal, cacheWrite, isCurrent,
      earliestYear: earliestPurchaseYear(scope.daap), confirmedEarliestYear,
      onProgress: (completed, total) => {
        if (active()) showCommerceProgress(progressOwner, completed, total)
      },
    }).then(async years => {
      await confirmedEarliestYear
      if (!scope.daap || !active() || years === scope.commerceYears) return
      scope.commerceYears = years
      return stageList()
    }).catch(() => undefined).finally(() => {
      if (scope.commerceRequest !== controller) return
      scope.commerceRequest = undefined
      hideCommerceProgress(progressOwner)
    })
  }, [country, scope, isCurrent, stageList])

  const cancelCommerce = useCallback(() => {
    scope.commerceRequest?.abort()
    scope.commerceRequest = undefined
    hideCommerceProgress(scope.progressOwner, true)
  }, [scope])

  const onScrollPhaseChange = useCallback((_previous: ScrollPhase, phase: ScrollPhase) => {
    if (getCurrentTab() !== Tab.Purchased) return
    scope.scrolling = phase !== "idle"
    applyPending()
  }, [scope, applyPending])

  const subscribeRefreshing = useCallback((update: (refreshing: boolean) => void) => {
    scope.refreshListeners.add(update)
    update(scope.items !== undefined && scope.request !== undefined)
    return () => { scope.refreshListeners.delete(update) }
  }, [scope])

  const reload = useCallback(async () => {
    if (!account || scope.request || getCurrentTab() !== Tab.Purchased || !isCurrent()) return
    const controller = new AbortController()
    scope.request = controller
    const coverage = Promise.withResolvers<number | undefined>()
    const finishCoverage = () => coverage.resolve(undefined)
    controller.signal.addEventListener("abort", finishCoverage)

    if (typeof scope.pending === "string") scope.pending = undefined
    if (scope.error) {
      scope.error = ""
      publish()
    }
    try {
      const cached = scope.snapshotRead ? undefined : await Promise.all([
        readPurchasedAppsSnapshot(account, country).catch(() => undefined),
        scope.commerce.read(),
      ])
      if (controller.signal.aborted || !isCurrent()) return
      if (cached) {
        const [daap, commerceYears] = cached
        scope.snapshotRead = true
        scope.daap = daap
        scope.commerceYears = commerceYears
        await stageList()
      }
      if (controller.signal.aborted || !isCurrent()) return
      if (scope.items) scope.refreshListeners.forEach(update => update(true))

      const request = queryPurchaseHistory(controller.signal)
      startCommerce(coverage.promise)
      const result = await request
      if (controller.signal.aborted || !isCurrent()) return
      if (result.country !== country) {
        cancelCommerce()
        return
      }

      const previous = scope.daap
      let next = result.apps
      if (previous) await Thread.runInBackground(() => { next = reconcileDaap(previous, result.apps) })
      if (controller.signal.aborted || !isCurrent()) return
      scope.loaded = true
      scope.daap = next
      coverage.resolve(earliestPurchaseYear(result.apps))
      if (next === previous) return
      scheduleCacheWrite()
      await stageList()
    } catch (error) {
      if (controller.signal.aborted || !isCurrent()) return
      cancelCommerce()
      if (scope.daap && scope.items) return
      const message = displayError(error, "无法加载购买记录，请重试")
      if (!scope.daap && scope.items) {
        scope.pending = message
        applyPending()
        return
      }
      if (!scope.daap) scope.pending = undefined
      commitList(undefined, message)
    } finally {
      finishCoverage()
      controller.signal.removeEventListener("abort", finishCoverage)
      if (scope.request === controller) {
        scope.request = undefined
        scope.refreshListeners.forEach(update => update(false))
      }
    }
  }, [account, country, scope, isCurrent, publish, scheduleCacheWrite, stageList, startCommerce, cancelCommerce,
    applyPending, commitList])

  useEffect(() => {
    scope.mounted = true
    const cancel = () => {
      scope.scrolling = false
      const controller = scope.request
      if (!controller) return
      scope.request = undefined
      controller.abort()
      scope.refreshListeners.forEach(update => update(false))
    }
    const onTabChanged = (tab: number) => {
      if (tab !== Tab.Purchased) {
        scope.scrolling = false
        return
      }
      const hadItems = scope.items !== undefined
      applyPending()
      if (!hadItems && scope.items && scope.request) scope.refreshListeners.forEach(update => update(true))
      if (!scope.loaded && !scope.error) void reload()
    }
    const unsubscribe = subscribeToTabs(onTabChanged)
    const unsubscribeCleanup = onCacheCleanup("purchased", () => {
      cancel()
      cancelCommerce()
      clearTimeout(scope.saveTimer)
      scope.saveTimer = undefined
      scope.daap = undefined
      scope.commerce = createCommerceHistory(account, country)
      scope.commerceYears = undefined
      scope.dirtyDaap = false
      scope.dirtyCommerce.clear()
      scope.pending = undefined
      scope.snapshotRead = false
      scope.loaded = false
      scope.cacheWrite = captureCacheWrite("purchased")
      commitList()
      onTabChanged(getCurrentTab())
    })
    onTabChanged(getCurrentTab())
    return () => {
      scope.mounted = false
      unsubscribe()
      unsubscribeCleanup()
      cancel()
      cancelCommerce()
      flushCache()
    }
  }, [account, country, scope, reload, applyPending, flushCache, commitList, cancelCommerce])

  const items = scope.items ?? emptyItems
  const status: PurchaseHistoryStatus = !account ? "unauthenticated"
    : items.length ? "ready"
      : scope.items ? "empty" : scope.error ? "error" : "loading"

  return { items, status, error: scope.error, reload, onScrollPhaseChange, subscribeRefreshing, scheduleCacheWrite,
    progressOwner: scope.progressOwner }
}
