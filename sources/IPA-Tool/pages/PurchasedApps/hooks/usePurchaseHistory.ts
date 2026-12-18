import { AbortController, useCallback, useEffect, useMemo, useRef, useState, type ScrollPhase } from "scripting"
import { getAuthStateSnapshot } from "../../../hooks/useAuth"
import { getCurrentTab, subscribeToTabs, Tab } from "../../../hooks/useTabs"
import { displayError } from "../../../localization/feedback"
import { readPurchasedAppsSnapshot, writePurchasedAppsSnapshot } from "../../../modules/PurchasedAppsCache"
import { queryPurchaseHistory } from "../../../services/api"
import { storeIdToCode } from "../../../utils/countries"
import type { PurchaseHistoryStatus, PurchasedAppItem } from "../model/types"

type Scope = {
  items?: PurchasedAppItem[]
  error: string
  snapshotRead: boolean
  loaded: boolean
  request?: AbortController
  pending?: PurchasedAppItem[]
  scrolling: boolean
  saveTimer?: ReturnType<typeof setTimeout>
  refreshListeners: Set<(refreshing: boolean) => void>
}

const emptyItems: PurchasedAppItem[] = []
const cacheBatchMs = 250

const matchesHistory = (previous: PurchasedAppItem[], latest: PurchasedAppItem[]) =>
  previous.length === latest.length && latest.every((item, index) => {
    const old = previous[index]
    return item.id === old.id && (!item.version || item.version === old.version)
  })

const reconcile = (previous: PurchasedAppItem[] | undefined, latest: PurchasedAppItem[]) => {
  if (!previous) return latest

  const byId = new Map(previous.map(item => [item.id, item]))
  let changed = previous.length !== latest.length
  const next = latest.map((item, index) => {
    const old = byId.get(item.id)
    changed ||= old !== previous[index]
    if (!old) return item
    if (!item.version || old.version === item.version) return old
    changed = true
    return { ...old, version: item.version, externalVersionId: undefined }
  })
  return changed ? next : previous
}

/** 后台读取本机快照，网络刷新只在列表停稳时提交。 */
export const usePurchaseHistory = (account: string, country: string) => {
  const scope = useMemo<Scope>(() => ({
    error: "",
    snapshotRead: false,
    loaded: false,
    scrolling: false,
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
    if (country && scope.items && isCurrent()) writePurchasedAppsSnapshot(account, country, scope.items)
  }, [scope, account, country, isCurrent])

  const scheduleCacheWrite = useCallback(() => {
    scope.saveTimer ??= setTimeout(flushCache, cacheBatchMs)
  }, [scope, flushCache])

  const showItems = useCallback((items: PurchasedAppItem[]) => {
    scope.items = items
    scope.error = ""
    publish()
  }, [scope, publish])

  const applyPending = useCallback(() => {
    const pending = scope.pending
    if (scope.scrolling || !pending || !isCurrent() || getCurrentTab() !== Tab.Purchased) return
    scope.pending = undefined

    const next = reconcile(scope.items, pending)
    scope.loaded = true
    if (next === scope.items) return
    showItems(next)
    scheduleCacheWrite()
  }, [scope, isCurrent, showItems, scheduleCacheWrite])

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

    if (scope.error) {
      scope.error = ""
      publish()
    }
    try {
      let snapshot: PurchasedAppItem[] | undefined
      if (!scope.snapshotRead) {
        await Thread.runInBackground(() => {
          snapshot = readPurchasedAppsSnapshot(account, country)
        }).catch(() => undefined)
      }
      if (controller.signal.aborted || !isCurrent()) return
      scope.snapshotRead = true
      if (snapshot) showItems(snapshot)
      if (scope.items) scope.refreshListeners.forEach(update => update(true))

      const result = await queryPurchaseHistory(controller.signal)
      if (controller.signal.aborted || !isCurrent() || result.country !== country) return

      let unchanged = false
      while (scope.items) {
        const previous = scope.items
        await Thread.runInBackground(() => {
          unchanged = matchesHistory(previous, result.apps)
        })
        if (controller.signal.aborted || !isCurrent()) return
        if (previous === scope.items) break
      }

      if (unchanged) {
        scope.loaded = true
        scope.pending = undefined
        return
      }
      scope.pending = result.apps
      applyPending()
    } catch (error) {
      if (controller.signal.aborted || !isCurrent() || scope.items) return
      scope.error = displayError(error, "无法加载购买记录，请重试")
      publish()
    } finally {
      if (scope.request === controller) {
        scope.request = undefined
        scope.refreshListeners.forEach(update => update(false))
      }
    }
  }, [account, country, scope, isCurrent, publish, showItems, applyPending])

  useEffect(() => {
    const cancel = () => {
      scope.scrolling = false
      const controller = scope.request
      if (!controller) return
      scope.request = undefined
      controller.abort()
      scope.refreshListeners.forEach(update => update(false))
    }
    const onTabChanged = (tab: number) => {
      if (tab !== Tab.Purchased) return cancel()
      applyPending()
      if (!scope.loaded) void reload()
    }
    const unsubscribe = subscribeToTabs(onTabChanged)
    onTabChanged(getCurrentTab())
    return () => {
      unsubscribe()
      cancel()
      flushCache()
    }
  }, [scope, reload, applyPending, flushCache])

  const items = scope.items ?? emptyItems
  const status: PurchaseHistoryStatus = !account ? "unauthenticated"
    : items.length ? "ready"
      : scope.items ? "empty" : scope.error ? "error" : "loading"

  return { items, status, error: scope.error, reload, onScrollPhaseChange, subscribeRefreshing, scheduleCacheWrite }
}
