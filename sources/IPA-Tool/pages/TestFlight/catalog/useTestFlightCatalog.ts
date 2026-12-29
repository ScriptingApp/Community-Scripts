import { AbortController, useCallback, useEffect, useMemo, useRef, useState } from "scripting"
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"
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

type SelectionRequest = { account: string; phase: "login" | "catalog" }
type AccountSelection = SelectionRequest | { account: string; phase: "loginFailed"; error: unknown }

export const useTestFlightCatalog = (keyword: string, preload: TestFlightCatalogPreload, motion: TestFlightListMotion) => {
  const [accounts, setAccounts] = useState(listTestFlightAccounts)
  const sessions = accountSessions(accounts)
  const sessionKey = JSON.stringify([...sessions])
  const [filter, setFilter] = useState<{ account?: string; existing?: WeakSet<TestFlightApp[]> }>({})
  const [selection, setSelection] = useState<AccountSelection | null>(null)
  const request = useRef<SelectionRequest | null>(null)
  const updateSelection = (next: AccountSelection | null) => {
    request.current = next?.phase === "loginFailed" ? null : next
    setSelection(next)
  }
  const pendingSelection = selection?.phase === "loginFailed" ? null : selection
  const pendingAccount = pendingSelection?.account
  const selectedAccount = filter.account && sessions.has(filter.account) ? filter.account : undefined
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
  const loadAccount = async (account: string) => {
    if (request.current || controller.signal.aborted || !visibleSessions.current?.has(account)) return
    const signedIn = testFlightAccountRevision(account) !== undefined
    if (signedIn && catalog.has(account)) {
      if (selection) updateSelection(null)
      return
    }
    const active: SelectionRequest = { account, phase: signedIn ? "catalog" : "login" }
    updateSelection(active)
    if (signedIn) {
      void refreshAccount(account)
      return
    }
    try {
      await loginTestFlight(account)
    } catch (error) {
      if (request.current === active) updateSelection({ account, phase: "loginFailed", error })
      return
    }
    if (request.current === active) updateSelection({ account, phase: "catalog" })
  }
  const selectAccount = (account?: string) => {
    if (request.current || account === selectedAccount) return
    void withAnimation(Animation.easeOut(0.24), () => {
      setFilter({ account, existing: new WeakSet(catalog.values()) })
    })
    if (account !== undefined) return loadAccount(account)
    if (selection) updateSelection(null)
  }
  const term = keyword.trim().toLowerCase()
  const renderedRows = useRef(new Map<string, TestFlightCatalogRow>())
  const { rows, nextExpiration } = useMemo(() => {
    const coldAccounts = new Set<string>()
    const entries = [...sessions].flatMap(([account, generation]) => {
      const apps = catalog.get(account)
      if (generation === undefined || !apps || (selectedAccount !== undefined && account !== selectedAccount)) return []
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
  }, [catalog, sessionKey, revision, expirationRevision, isColdArrival, selectedAccount, filter])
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
    const selectionAccount = request.current?.account ?? selection?.account
    if (selectionAccount && !sessions.has(selectionAccount)) updateSelection(null)
    if (filter.account && !sessions.has(filter.account))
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
    if (signedIn && catalog.has(account)) {
      void withAnimation(Animation.easeOut(0.24), () => updateSelection(null))
      return
    }
    if (isAccountLoading(account)) return
    if (!signedIn || errors.has(account)) {
      updateSelection(null)
      return
    }
    void refreshAccount(account)
  }, [pendingSelection, catalog, controller, sessionKey, revision, pendingLoading, refreshAccount])

  const signedOut = new Set(accounts.filter(account => sessions.get(account) === undefined))
  const readSelectionError = () => {
    if (!selectedAccount || pendingSelection) return
    if (signedOut.has(selectedAccount) && selection?.phase === "loginFailed" && selection.account === selectedAccount)
      return displayError(selection.error, "无法登录 TestFlight，请重试")
    if (!catalog.has(selectedAccount) && errors.has(selectedAccount))
      return displayError(errors.get(selectedAccount), "无法加载 TestFlight，请重试")
    if (signedOut.has(selectedAccount)) return tr("TestFlight 会话已失效，请重新登录")
  }
  const selectionError = readSelectionError()
  const activeAccounts = (selectedAccount ? [selectedAccount] : accounts.filter(account => !signedOut.has(account)))
    .filter(account => account !== pendingAccount)
  const failedAccounts = selectionError ? [] : activeAccounts.filter(account => errors.has(account))
  const catalogLoading = !selectionError && !rows.length && activeAccounts.some(account => !catalog.has(account) && !errors.has(account))
  return {
    accounts, rows, term,
    signedOut, selectedAccount, selectAccount, selectionPhase: pendingSelection?.phase, selectionError, retrySelection: loadAccount,
    catalogLoading, failedAccounts, hasSignedInAccounts: accounts.length > signedOut.size,
    syncAccounts, refresh, refreshAccount, useCatalogJobs,
  }
}
