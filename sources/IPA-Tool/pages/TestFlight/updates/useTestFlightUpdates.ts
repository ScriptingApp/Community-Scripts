import { AbortController, AppEvents, useCallback, useEffect, useRef, useState } from "scripting"
import { createGlobalState } from "../../../modules/createGlobalStateUtils"
import { canDirectlyInstallTestFlightBuild, listTestFlightAccounts, onTestFlightSessionsChanged, testFlightAccountRevision } from "../../../services/api/testFlight"
import {
  checkInstalledTestFlightUpdates, isNewerTestFlightBuild, onTestFlightDeviceChanged, onTestFlightInstallationComplete, onTestFlightUpdateIdentitiesChanged,
  type InstalledTestFlightApp, type TestFlightUpdate, type TestFlightUpdateTarget,
} from "../../../services/api/testFlightUpdates"
import type { TestFlightListMotion } from "../catalog/testFlightListMotion"

export type TestFlightUpdateData = { installed?: InstalledTestFlightApp[]; updates: TestFlightUpdate[] }
type UpdateState = { data: TestFlightUpdateData; refreshing: boolean }
const initialState: UpdateState = { data: { updates: [] }, refreshing: false }
const useUpdateStore = createGlobalState((state, patch: Partial<UpdateState>) => ({ ...state, ...patch }), initialState)
const dataListeners = new Set<() => void>()
const getData = () => useUpdateStore.getState().data
const publishData = (patch: Partial<TestFlightUpdateData>) => {
  useUpdateStore.dispatchState({ data: { ...getData(), ...patch } })
  dataListeners.forEach(listener => listener())
}
const selectRefreshing = (state: UpdateState) => state.refreshing
export const useTestFlightUpdateRefreshing = () => useUpdateStore.useSelector(selectRefreshing)

const useSettledUpdate = <Value,>(motion: TestFlightListMotion, select: (data: TestFlightUpdateData) => Value) => {
  const [value, setValue] = useState(() => select(getData()))
  useEffect(() => {
    let displayed = value
    const commit = () => {
      const next = select(getData())
      if (Object.is(displayed, next)) return
      displayed = next
      setValue(next)
    }
    const queue = () => motion.whenSettled(commit)
    dataListeners.add(queue)
    queue()
    return () => { dataListeners.delete(queue); motion.cancelSettled(commit) }
  }, [motion, select])
  return value
}

const selectUpdateData = (data: TestFlightUpdateData) => data
const selectUpdateCount = (data: TestFlightUpdateData) => data.updates.length
export const useTestFlightUpdateData = (motion: TestFlightListMotion) => useSettledUpdate(motion, selectUpdateData)
export const useTestFlightUpdateCount = (motion: TestFlightListMotion) => useSettledUpdate(motion, selectUpdateCount)

const setRefreshing = (refreshing: boolean) => {
  if (useUpdateStore.getState().refreshing !== refreshing)
    useUpdateStore.dispatchState({ refreshing })
}

const readScope = () => {
  const sessions = listTestFlightAccounts().flatMap(account => {
    const revision = testFlightAccountRevision(account)
    return revision === undefined ? [] : [[account, revision] as const]
  })
  return { sessions: new Map(sessions), key: JSON.stringify(sessions) }
}

const reuseByBundle = <Item,>(previous: Item[], next: Item[], bundle: (item: Item) => string) => {
  if (previous === next) return previous
  const byBundle = new Map(previous.map(item => [bundle(item).toLowerCase(), item]))
  const rows = next.map(item => {
    const old = byBundle.get(bundle(item).toLowerCase())
    return old && (old === item || JSON.stringify(old) === JSON.stringify(item)) ? old : item
  })
  return rows.length === previous.length && rows.every((row, index) => row === previous[index]) ? previous : rows
}

const publish = (next: TestFlightUpdate[]) => {
  const previous = getData().updates
  const updates = reuseByBundle(previous, next, update => update.app.bundleId)
  if (updates !== previous) publishData({ updates })
}

export const useTestFlightUpdateChecks = () => {
  const [scope, setScope] = useState(readScope)
  const currentScope = useRef(scope)
  const requestServerCheck = useRef<(() => void) | undefined>(undefined)
  const syncScope = useCallback(() => {
    const next = readScope()
    const previous = currentScope.current
    if (next.key === previous.key) return false
    currentScope.current = next
    const updates = getData().updates
    const retained = updates.flatMap((update): TestFlightUpdate[] => {
      const [first, ...remaining] = update.downloadOptions.filter(({ account }) =>
        next.sessions.has(account) && next.sessions.get(account) === previous.sessions.get(account))
      if (!first) return []
      if (remaining.length + 1 === update.downloadOptions.length) return [update]
      return [{ ...update, downloadOptions: [first, ...remaining] }]
    })
    if (retained.length !== updates.length || retained.some((update, index) => update !== updates[index])) publish(retained)
    setScope(next)
    return true
  }, [])
  const refreshUpdates = useCallback(() => {
    setRefreshing(true)
    if (!syncScope()) requestServerCheck.current?.()
  }, [syncScope])

  useEffect(() => {
    const unsubscribe = onTestFlightSessionsChanged(syncScope)
    return () => {
      unsubscribe()
      useUpdateStore.resetState()
    }
  }, [syncScope])

  useEffect(() => {
    const { sessions } = scope
    const accounts = [...sessions.keys()]
    const controller = new AbortController()
    const { signal } = controller
    const updateTargets = (updates: TestFlightUpdate[]): TestFlightUpdateTarget[] =>
      updates.flatMap(({ downloadOptions, installedAccount, app }) => downloadOptions.map(({ account }) => ({
        account, installedAccount, appId: app.id, bundleId: app.bundleId, buildId: app.latest.id,
      })))
    let targets = updateTargets(getData().updates)
    let reading = false
    let needsLocalCheck = false
    let needsServerCheck = false
    let expiryTimer: ReturnType<typeof setTimeout> | undefined
    const clearInstalledState = () => {
      targets = []
      if (expiryTimer !== undefined) clearTimeout(expiryTimer)
      expiryTimer = undefined
      const { installed, updates } = getData()
      if (installed !== undefined || updates.length) publishData({ installed: undefined, updates: [] })
    }
    const isCurrent = () => !signal.aborted && currentScope.current === scope
    const syncExpiry = (updates: TestFlightUpdate[]) => {
      if (!isCurrent()) return
      if (expiryTimer !== undefined) clearTimeout(expiryTimer)
      const available = updates.filter(({ app }) => canDirectlyInstallTestFlightBuild(app, app.latest))
      publish(available.length === updates.length ? updates : available)
      const deadline = available.reduce((next, { app }) =>
        Math.min(next, app.latest.expiration ? Date.parse(app.latest.expiration) : Infinity), Infinity)
      if (Number.isFinite(deadline)) {
        expiryTimer = setTimeout(() => syncExpiry(getData().updates), Math.min(Math.max(0, deadline - Date.now()), 2_147_483_647))
      }
    }
    const read = (checkServer = false, retryLocalIfUnavailable = false) => {
      if (!isCurrent()) return
      if (reading) {
        needsServerCheck ||= checkServer
        needsLocalCheck ||= !checkServer
        return
      }
      reading = true
      const manualRefresh = checkServer && useUpdateStore.getState().refreshing
      let scannedInstalled = false
      const load = async () => {
        const result = await checkInstalledTestFlightUpdates(accounts, signal, checkServer ? undefined : targets, scanned => {
          if (!isCurrent()) return
          if (scanned === undefined && manualRefresh) clearInstalledState()
          if (scanned === undefined || needsLocalCheck) return
          const previous = getData()
          const installed = previous.installed ? reuseByBundle(previous.installed, scanned, app => app.bundleId) : scanned
          if (installed === previous.installed) return
          const byBundle = new Map(installed.map(app => [app.bundleId.toLowerCase(), app]))
          const updates = previous.updates.filter(update => {
            const local = byBundle.get(update.app.bundleId.toLowerCase())
            return local && (local.account ?? "").toLowerCase() === (update.installedAccount ?? "").toLowerCase() &&
              isNewerTestFlightBuild(update.app.latest, local)
          })
          publishData(updates.length === previous.updates.length ? { installed } : { installed, updates })
        })
        if (!result?.isCurrent() || !isCurrent()) return
        const { updates } = result
        scannedInstalled = true
        if (checkServer) targets = updateTargets(updates)
        if (!needsLocalCheck) syncExpiry(updates)
      }
      void load().catch(() => {}).finally(() => {
        reading = false
        if (!isCurrent()) return
        const recheckLocal = needsLocalCheck || (retryLocalIfUnavailable && !scannedInstalled)
        const recheckServer = needsServerCheck
        needsLocalCheck = false
        needsServerCheck = false
        if (recheckServer) return read(true, recheckLocal)
        if (checkServer) setRefreshing(false)
        if (recheckLocal) read()
      })
    }

    const onScenePhase = (phase: "active" | "inactive" | "background") => {
      if (phase === "active" && !syncScope()) read()
    }
    syncExpiry(getData().updates)
    const eligibleAccounts = new Set(accounts.map(account => account.toLowerCase()))
    const unsubscribeIdentities = onTestFlightUpdateIdentitiesChanged(account => {
      if (eligibleAccounts.has(account.toLowerCase())) read(true)
    })
    const checkServer = () => read(true)
    requestServerCheck.current = checkServer
    const unsubscribe = onTestFlightInstallationComplete(() => {
      if (reading) needsLocalCheck = true
      checkServer()
    })
    const unsubscribeDevice = onTestFlightDeviceChanged(change => {
      clearInstalledState()
      if (change === "pairing") checkServer()
    })
    AppEvents.scenePhase.addListener(onScenePhase)
    checkServer()
    return () => {
      requestServerCheck.current = undefined
      controller.abort()
      if (expiryTimer !== undefined) clearTimeout(expiryTimer)
      unsubscribe()
      unsubscribeDevice()
      unsubscribeIdentities()
      AppEvents.scenePhase.removeListener(onScenePhase)
    }
  }, [scope, syncScope])

  return refreshUpdates
}
