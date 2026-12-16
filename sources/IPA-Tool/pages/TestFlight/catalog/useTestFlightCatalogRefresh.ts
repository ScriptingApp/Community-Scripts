import { useCallback, useEffect, useMemo, useRef, useState, type AbortSignal } from "scripting"
import { createGlobalState } from "../../../modules/createGlobalStateUtils"
import { testFlightAccountRevision, listTestFlightApps, type TestFlightApp } from "../../../services/api/testFlight"
import type { CachedCatalog } from "./catalog"
import type { TestFlightCatalogPreload } from "./catalogPreload"
import { clearTestFlightHistory } from "../history/useTestFlightRequest"
import type { TestFlightListMotion } from "./testFlightListMotion"

type Job = { promise: Promise<void>; generation: string; manual: boolean }

const createCatalogJobs = () => createGlobalState(
  (jobs: Map<string, Job>, change?: { type: "set"; account: string; job?: Job }) => {
    if (!change) return jobs
    const next = new Map(jobs)
    if (change.job) next.set(change.account, change.job)
    else next.delete(change.account)
    return next
  },
  new Map<string, Job>(),
)

const reuseApps = (previous: TestFlightApp[] | undefined, apps: TestFlightApp[]) => {
  if (!previous || previous === apps) return apps
  const byId = new Map(previous.map(app => [app.id, app]))
  const next = apps.map(app => {
    const cached = byId.get(app.id)
    return cached && (cached === app || JSON.stringify(cached) === JSON.stringify(app)) ? cached : app
  })
  return next.length === previous.length && next.every((app, index) => app === previous[index]) ? previous : next
}

export const useTestFlightCatalogRefresh = (accounts: string[], catalog: CachedCatalog,
  signal: AbortSignal, preload: TestFlightCatalogPreload, motion: TestFlightListMotion) => {
  const [revision, setRevision] = useState(0)
  const [jobs] = useState(createCatalogJobs)
  const errors = useMemo(() => new Map<string, unknown>(), [signal])
  const coldArrivals = useRef(new WeakSet<TestFlightApp[]>())
  const isColdArrival = useCallback((apps: TestFlightApp[]) => coldArrivals.current.has(apps), [])
  const publishRevision = useCallback(() => setRevision(value => value + 1), [])
  const bump = () => motion.whenSettled(publishRevision)
  useEffect(() => () => { motion.cancelSettled(publishRevision) }, [motion, publishRevision])
  const clearAccount = (account: string) => {
    const hadApps = catalog.delete(account)
    const hadError = errors.delete(account)
    if (hadApps || hadError) bump()
  }

  const refreshAccount = useCallback((account: string, manual = false) => {
    if (signal.aborted) return Promise.resolve()
    const generation = testFlightAccountRevision(account)
    if (generation === undefined) {
      clearAccount(account)
      return Promise.resolve()
    }
    const previous = jobs.getState().get(account)
    if (previous?.generation === generation && (!manual || previous.manual))
      return previous.promise
    const isCurrent = () => !signal.aborted && jobs.getState().get(account)?.promise === promise
    const publish = (apps: TestFlightApp[], fromNetwork = false) => {
      signal.throwIfAborted()
      if (!isCurrent() || testFlightAccountRevision(account) !== generation) return
      const previousApps = catalog.get(account)
      const nextApps = reuseApps(previousApps, apps)
      const changed = nextApps !== previousApps
      const recovered = fromNetwork && errors.delete(account)
      if (changed && fromNetwork && !previousApps && nextApps.length) coldArrivals.current.add(nextApps)
      if (changed && fromNetwork) preload.remember(account, generation, nextApps)
      if (changed) catalog.set(account, nextApps)
      if (changed || recovered) bump()
    }
    const hydrate = async () => {
      if (manual || catalog.has(account)) return
      const cached = await preload.read(account, generation)
      if (cached !== undefined) publish(cached)
    }
    const promise: Promise<void> = Promise.resolve().then(async () => {
      try {
        await hydrate()
        if (!isCurrent() || testFlightAccountRevision(account) !== generation) return
        publish(await listTestFlightApps(account, signal, manual), true)
      } catch (error) {
        if (!isCurrent()) return
        const current = testFlightAccountRevision(account)
        if (current !== undefined && current !== generation) return
        if (current === undefined) catalog.delete(account)
        errors.set(account, error)
        bump()
      }
    }).finally(() => {
      if (isCurrent()) jobs.dispatchState({ type: "set", account })
    })
    jobs.dispatchState({ type: "set", account, job: { promise, generation, manual } })
    return promise
  }, [catalog, signal, preload, jobs, motion, publishRevision])

  const refresh = (manual = false) => {
    if (manual && !signal.aborted) {
      for (const account of accounts) clearTestFlightHistory(account, catalog.get(account))
    }
    return Promise.all(accounts.map(account => refreshAccount(account, manual)))
  }
  const isAccountLoading = (account: string) => jobs.getState().has(account)
  return { revision, useCatalogJobs: jobs.useSelector, isAccountLoading, refreshAccount, refresh,
    errors, clearAccount, isColdArrival }
}
