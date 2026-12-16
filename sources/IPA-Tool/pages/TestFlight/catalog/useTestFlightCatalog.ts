import { AbortController, useCallback, useEffect, useMemo, useRef, useState } from "scripting"
import { tr } from "../../../localization"
import { displayError, showAlert } from "../../../localization/feedback"
import { listTestFlightAccounts, loginTestFlight, onTestFlightSessionsChanged, testFlightAccountRevision, type TestFlightApp } from "../../../services/api/testFlight"
import { aggregateTestFlightCatalog } from "../../../services/api/testFlightCatalog"
import type { CachedCatalog, TestFlightCatalogRow } from "./catalog"
import type { TestFlightCatalogPreload } from "./catalogPreload"
import { useTestFlightCatalogRefresh } from "./useTestFlightCatalogRefresh"
import type { TestFlightListMotion } from "./testFlightListMotion"

const accountSessions = (accounts: string[]) =>
  new Map(accounts.map(account => [account, testFlightAccountRevision(account)]))

const sameAccounts = (previous?: string[], next?: string[]) =>
  previous === next || (!!previous && !!next && previous.length === next.length &&
    previous.every((account, index) => account === next[index]))

type AccountSelection = { account: string; phase: "login" | "catalog" }

export const useTestFlightCatalog = (keyword: string, preload: TestFlightCatalogPreload, motion: TestFlightListMotion) => {
  const [accounts, setAccounts] = useState(listTestFlightAccounts)
  const sessions = accountSessions(accounts)
  const sessionKey = JSON.stringify([...sessions])
  const [filter, setFilter] = useState<{ account?: string; existing?: WeakSet<TestFlightApp[]> }>({})
  const selectedAccount = filter.account && sessions.get(filter.account) !== undefined ? filter.account : undefined
  const [pendingSelection, setPendingSelection] = useState<AccountSelection | null>(null)
  const request = useRef<AccountSelection | null>(null)
  const updatePendingSelection = (next: AccountSelection | null) => {
    request.current = next
    setPendingSelection(next)
  }
  const pendingAccount = pendingSelection?.account
  const visibleSessions = useRef<ReturnType<typeof accountSessions> | null>(null)
  visibleSessions.current ??= sessions
  const [expirationRevision, refreshExpiration] = useState(0)
  const [catalog] = useState(() => {
    const catalog: CachedCatalog = new Map()
    for (const [account, generation] of sessions) {
      if (generation === undefined) continue
      const apps = preload.peek(account, generation)
      if (apps !== undefined) catalog.set(account, apps)
    }
    return catalog
  })
  const [controller] = useState(() => new AbortController())
  const { revision, refresh, clearAccount, refreshAccount, isColdArrival, useCatalogJobs, isAccountLoading, errors } =
    useTestFlightCatalogRefresh(accounts, catalog, controller.signal, preload, motion)
  const commitAccount = (account?: string, arrivingApps?: TestFlightApp[]) => {
    void withAnimation(Animation.easeOut(0.24), () => {
      setFilter({ account, existing: new WeakSet([...catalog.values()].filter(apps => apps !== arrivingApps)) })
      if (request.current) updatePendingSelection(null)
    })
  }
  const selectAccount = async (account?: string) => {
    if (request.current || account === selectedAccount) return
    const signedIn = account !== undefined && testFlightAccountRevision(account) !== undefined
    if (account === undefined || (signedIn && catalog.has(account))) {
      commitAccount(account)
      return
    }
    if (signedIn) {
      updatePendingSelection({ account, phase: "catalog" })
      void refreshAccount(account)
      return
    }
    const login: AccountSelection = { account, phase: "login" }
    updatePendingSelection(login)
    try {
      await loginTestFlight(account)
    } catch (error) {
      if (request.current !== login) return
      updatePendingSelection(null)
      void showAlert({ message: displayError(error, "无法登录 TestFlight，请重试") })
      return
    }
    if (request.current === login) updatePendingSelection({ account, phase: "catalog" })
  }
  const term = keyword.trim().toLowerCase()
  const renderedRows = useRef(new Map<string, TestFlightCatalogRow>())
  const { rows, nextExpiration } = useMemo(() => {
    const coldAccounts = new Set<string>()
    const entries = [...sessions].flatMap(([account, generation]) => {
      const apps = catalog.get(account)
      if (generation === undefined || !apps || (account === pendingAccount && account !== selectedAccount) ||
          (selectedAccount !== undefined && account !== selectedAccount)) return []
      if (isColdArrival(apps) && !filter.existing?.has(apps)) coldAccounts.add(account)
      return [{ account, apps }]
    })
    const { items, nextExpiration } = aggregateTestFlightCatalog(entries)
    const rows = items.map(({ sourceAccounts, ...row }) => {
      const cold = sourceAccounts.every(account => coldAccounts.has(account))
      const previous = renderedRows.current.get(row.id)
      if (previous?.app === row.app && previous.account === row.account && previous.cold === cold &&
          sameAccounts(previous.downloadAccounts, row.downloadAccounts) &&
          sameAccounts(previous.iphoneDownloadAccounts, row.iphoneDownloadAccounts)) return previous
      return { ...row, cold }
    })
    renderedRows.current = new Map(rows.map(row => [row.id, row]))
    return { nextExpiration, rows }
  }, [catalog, sessionKey, revision, expirationRevision, isColdArrival, selectedAccount, filter, pendingAccount])
  useEffect(() => {
    if (!Number.isFinite(nextExpiration)) return
    const expire = () => refreshExpiration(value => value + 1)
    let timer: ReturnType<typeof setTimeout>
    const schedule = () => {
      const remaining = nextExpiration - Date.now()
      if (remaining <= 0) {
        motion.whenSettled(expire)
        return
      }
      timer = setTimeout(schedule, Math.min(remaining, 2_147_483_647))
    }
    schedule()
    return () => { clearTimeout(timer); motion.cancelSettled(expire) }
  }, [nextExpiration, motion])
  useEffect(() => () => controller.abort(), [controller])
  useEffect(() => () => { request.current = null }, [])

  const reconcileAccounts = () => {
    if (controller.signal.aborted) return
    const next = listTestFlightAccounts()
    const sessions = accountSessions(next)
    const previous = visibleSessions.current
    visibleSessions.current = sessions
    if (filter.account && sessions.get(filter.account) === undefined)
      setFilter({ existing: new WeakSet(catalog.values()) })
    for (const [account, generation] of previous ?? []) {
      if (sessions.has(account) && sessions.get(account) === generation) continue
      preload.forget(account, generation)
      clearAccount(account)
    }
    if (next.length === accounts.length && next.every((account, index) =>
      account === accounts[index] && previous?.get(account) === sessions.get(account))) return
    const newlySignedIn = [...sessions].some(([account, generation]) =>
      generation !== undefined && previous?.get(account) === undefined)
    if ((next.length === 0) !== (accounts.length === 0)) void withAnimation(() => setAccounts(next))
    else if (newlySignedIn) void withAnimation(Animation.easeOut(0.24), () => setAccounts(next))
    else setAccounts(next)
    for (const [account, generation] of sessions) {
      if (generation !== undefined && previous?.get(account) !== generation) void refreshAccount(account)
    }
  }
  const reconcile = useRef(reconcileAccounts)
  reconcile.current = reconcileAccounts
  const syncAccounts = useCallback(() => reconcile.current(), [])
  useEffect(() => onTestFlightSessionsChanged(syncAccounts), [syncAccounts])
  useEffect(() => {
    syncAccounts()
    void refresh()
  }, [controller])

  const pendingLoading = useCatalogJobs(jobs => pendingAccount !== undefined && jobs.has(pendingAccount))
  useEffect(() => {
    if (pendingSelection?.phase !== "catalog" || request.current !== pendingSelection || controller.signal.aborted) return
    const { account } = pendingSelection
    const signedIn = testFlightAccountRevision(account) !== undefined
    const apps = signedIn ? catalog.get(account) : undefined
    if (apps !== undefined) {
      commitAccount(account, isColdArrival(apps) ? apps : undefined)
      return
    }
    if (isAccountLoading(account)) return
    if (!signedIn || errors.has(account)) {
      updatePendingSelection(null)
      void showAlert({ message: displayError(errors.get(account), "无法加载 TestFlight，请重试") })
      return
    }
    void refreshAccount(account)
  }, [pendingSelection, catalog, controller, sessionKey, revision, pendingLoading, refreshAccount])

  const signedOut = new Set(accounts.filter(account => sessions.get(account) === undefined))
  const activeAccounts = (selectedAccount ? [selectedAccount] : accounts.filter(account => !signedOut.has(account)))
    .filter(account => account !== pendingAccount)
  const failedAccounts = activeAccounts.filter(account => errors.has(account))
  const catalogLoading = !rows.length && activeAccounts.some(account => !catalog.has(account) && !errors.has(account))
  return {
    accounts, rows, term,
    signedOut, selectedAccount, selectAccount, selectionPhase: pendingSelection?.phase,
    catalogLoading, failedAccounts, hasSignedInAccounts: accounts.length > signedOut.size,
    syncAccounts, refresh, refreshAccount, useCatalogJobs,
  }
}
