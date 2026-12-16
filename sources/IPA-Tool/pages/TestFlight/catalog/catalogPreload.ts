import { listTestFlightAccounts, readCachedTestFlightApps, testFlightAccountRevision, type TestFlightApp } from "../../../services/api/testFlight"

type Entry = {
  generation: string
  apps?: TestFlightApp[]
  pending?: Promise<TestFlightApp[] | undefined>
}

export const createTestFlightCatalogPreload = () => {
  const accounts = new Map<string, Entry>()
  const entryFor = (account: string, generation: string) => {
    const entry = accounts.get(account)
    return entry?.generation === generation ? entry : undefined
  }
  const read = (account: string, generation: string) => {
    const existing = entryFor(account, generation)
    if (existing?.apps !== undefined) return Promise.resolve(existing.apps)
    if (existing?.pending) return existing.pending
    const entry: Entry = { generation }
    const pending = readCachedTestFlightApps(account).catch(() => undefined).then(apps => {
      if (entryFor(account, generation) !== entry) return
      entry.apps = apps
      entry.pending = undefined
      return apps
    })
    entry.pending = pending
    accounts.set(account, entry)
    return pending
  }

  return {
    warm: () => Promise.all(listTestFlightAccounts().map(account => {
      const generation = testFlightAccountRevision(account)
      return generation === undefined ? undefined : read(account, generation)
    })),
    peek: (account: string, generation: string) => entryFor(account, generation)?.apps,
    read,
    remember: (account: string, generation: string, apps: TestFlightApp[]) =>
      accounts.set(account, { generation, apps }),
    forget: (account: string, generation?: string) => {
      if (accounts.get(account)?.generation === generation) accounts.delete(account)
    },
  }
}

export type TestFlightCatalogPreload = ReturnType<typeof createTestFlightCatalogPreload>
