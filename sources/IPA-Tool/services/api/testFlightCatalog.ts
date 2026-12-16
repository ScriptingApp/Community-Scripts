import { isTestFlightAppCurrent, supportsTestFlightIPADownload, type TestFlightApp } from "./testFlight"

type CatalogOwner = { account: string; app: TestFlightApp }
type CatalogEntry = { account: string; apps: TestFlightApp[] }
export type TestFlightCatalogItem = CatalogOwner & {
  id: string
  sourceAccounts: string[]
  downloadAccounts: string[]
  iphoneDownloadAccounts?: string[]
}

const updateTime = (app: TestFlightApp) => app.updatedAt ? Date.parse(app.updatedAt) : -Infinity
const downloadCandidate = (app: TestFlightApp, now: number) => {
  const build = app.latest
  return supportsTestFlightIPADownload(app) && !!build && (build.available || build.deviceIncompatible) &&
    !!build.id && !!build.version && !!build.number.trim() && (!build.expiration || Date.parse(build.expiration) > now)
}

const compareOwners = (first: CatalogOwner, second: CatalogOwner, now: number) => {
  const available = Number(!!downloadCandidate(second.app, now)) - Number(!!downloadCandidate(first.app, now))
  const left = first.app.latest
  const right = second.app.latest
  if (available || !left || !right) return available || updateTime(second.app) - updateTime(first.app)
  return right.version.localeCompare(left.version, undefined, { numeric: true }) ||
    right.number.localeCompare(left.number, undefined, { numeric: true }) ||
    right.id.localeCompare(left.id, undefined, { numeric: true }) ||
    Number(right.available) - Number(left.available)
}

export const aggregateTestFlightCatalog = (entries: CatalogEntry[]) => {
  const now = Date.now()
  let nextExpiration = Infinity
  const appsById = new Map<string, CatalogOwner[]>()
  for (const { account, apps } of entries) {
    for (const app of apps) {
      if (!isTestFlightAppCurrent(app)) continue
      const appExpiry = Date.parse(app.buildExpiration ?? "")
      const buildExpiry = Date.parse(app.latest?.expiration ?? "")
      if (appExpiry > now) nextExpiration = Math.min(nextExpiration, appExpiry)
      if (buildExpiry > now) nextExpiration = Math.min(nextExpiration, buildExpiry)
      const owners = appsById.get(app.id) ?? []
      owners.push({ account, app })
      appsById.set(app.id, owners)
    }
  }
  const items: TestFlightCatalogItem[] = [...appsById].map(([id, owners]) => {
    const representative = owners.reduce((first, second) => compareOwners(first, second, now) > 0 ? second : first)
    const build = representative.app.latest
    const candidates = build ? owners.filter(({ app }) => downloadCandidate(app, now) &&
      app.latest?.id === build.id && app.latest.number === build.number) : []
    const iphoneOnly = candidates.filter(({ app }) => app.latest?.available)
    return {
      ...representative,
      id,
      sourceAccounts: owners.map(owner => owner.account),
      downloadAccounts: candidates.map(owner => owner.account),
      ...(iphoneOnly.length !== candidates.length && { iphoneDownloadAccounts: iphoneOnly.map(owner => owner.account) }),
    }
  })
  items.sort((left, right) => updateTime(right.app) - updateTime(left.app) ||
    left.app.name.localeCompare(right.app.name) || left.id.localeCompare(right.id))
  return { items, nextExpiration }
}
