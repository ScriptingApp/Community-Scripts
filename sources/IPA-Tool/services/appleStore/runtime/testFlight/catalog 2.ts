import { AbortController, type AbortSignal } from "scripting"
import { openCatalog, type CatalogEntry, type CatalogSnapshot } from "./catalogRepository"
import { isCurrentApp, isExpired, parseCatalogDetails, parseCatalogIndex, rows, type TestFlightCatalogIndexEntry } from "./models"
import { withCatalogPostSlot } from "./catalogPostLimiter"
import { awaitWithAbort } from "./awaitWithAbort"
import { followPages, segment, type PageRequest, type Session, type TestFlightPage } from "./protocol"
import type { TestFlightApp, TestFlightBuild, TestFlightBuildTarget } from "../../types"
import { defaultTestFlightEnvironment } from "../../../../types/TestFlightEnvironment"
import { tr } from "../../../../localization"
import type { InstalledTestFlightApp } from "./installedApps"

type ReadPage = (path: string, init: PageRequest, next?: URL) => Promise<TestFlightPage>
type DetailIndex = Pick<TestFlightCatalogIndexEntry, "id" | "appId"> & { etag?: string | null; buildId?: string }
type DetailResults = Map<string, TestFlightApp[]>
type RegisterBatch = (batch: DetailIndex[]) => (details?: DetailResults) => void
const batchSize = 50
const batchWorkers = 10
const cancelledCatalog = () => new Error(tr("TestFlight 目录请求已取消"))
const catalogScope = (session: Session) =>
  JSON.stringify([session.accountId, session.dsId, defaultTestFlightEnvironment])
const updateIdentityListeners = new Set<(account: string) => void>()

/** Read persisted catalog only; undefined means no valid snapshot, [] is a cached empty catalog. */
export const readCachedCatalog = async (session: Session): Promise<TestFlightApp[] | undefined> => {
  const cached = (await openCatalog(catalogScope(session))).read()
  if (!cached?.indexRevision) return
  return currentApps(cached)
}

export type TestFlightUpdateInput = InstalledTestFlightApp & { appAdamId: number }

const updateIdentities = (snapshot?: Pick<CatalogSnapshot, "entries">) => {
  const ids = new Map<string, number | null>()
  const listedApps = snapshot?.entries.flatMap(entry => entry.listed === false ? [] : entry.apps) ?? []
  for (const app of listedApps) {
    if (app.platform.toLowerCase() !== "ios" || typeof app.bundleId !== "string" ||
        !app.bundleId || !/^[1-9]\d*$/.test(app.id)) continue
    const id = Number(app.id)
    if (!Number.isSafeInteger(id)) continue
    const bundle = app.bundleId.toLowerCase()
    const previous = ids.get(bundle)
    ids.set(bundle, previous === undefined || previous === id ? id : null)
  }
  return ids
}

export const onUpdateIdentitiesChanged = (listener: (account: string) => void) => {
  updateIdentityListeners.add(listener)
  return () => { updateIdentityListeners.delete(listener) }
}

export const readInstalledUpdateInputs = async (
  session: Session, installed: InstalledTestFlightApp[],
): Promise<TestFlightUpdateInput[]> => {
  if (!installed.length) return []
  const snapshot = (await openCatalog(catalogScope(session))).read()
  if (!snapshot?.indexRevision) return []
  const ids = updateIdentities(snapshot)
  return installed.flatMap(app => {
    const appAdamId = ids.get(app.bundleId.toLowerCase())
    return appAdamId ? [{ ...app, appAdamId }] : []
  })
}

const currentApps = (snapshot: Pick<CatalogSnapshot, "entries">) =>
  snapshot.entries.flatMap(entry => entry.listed === false ? [] : entry.apps.filter(isCurrentApp))

const iosApp = (apps: TestFlightApp[] | undefined) => apps?.find(app => app.platform.toLowerCase() === "ios")
const latestBuild = (app?: TestFlightApp) =>
  app?.latest ?? (app?.unavailableLatest?.deviceIncompatible ? app.unavailableLatest : undefined)

const withTarget = (app: TestFlightApp | undefined, latest: TestFlightBuild | undefined) =>
  app && latest && (latest.available || latest.deviceIncompatible) && latest.version && latest.number && !isExpired(latest.expiration)
    ? { ...app, latest, unavailableLatest: undefined, buildExpired: undefined, buildExpiration: latest.expiration }
    : undefined

const cachedTarget = (entry: CatalogEntry | undefined, buildId: string) => {
  const app = iosApp(entry?.apps)
  const latest = latestBuild(app)
  const build = latest?.id === buildId ? latest : entry?.builds?.find(candidate => candidate?.id === buildId)
  return withTarget(app, build)
}

const entriesById = (snapshot?: CatalogSnapshot) => new Map(snapshot?.entries.map(entry => [entry.id, entry]))

const sameETag = (previous: string, next: string | null) =>
  previous.replace(/^W\//, "") === next?.replace(/^W\//, "")

type DetailRequests = Map<string, Promise<TestFlightApp[] | undefined>>
const catalogRefresh = { count: 0, requests: new Map() as DetailRequests }

type UpdateDetails = {
  requests: DetailRequests
  builds: Map<string, Promise<TestFlightBuild | undefined>>
}

const detailKey = ({ id, etag, buildId }: DetailIndex) =>
  buildId ? JSON.stringify([id, buildId]) : etag ? JSON.stringify([id, etag]) : undefined

const shareableSummary = (apps?: TestFlightApp[]) =>
  apps?.length && apps.every(app => app.latest?.available && app.latest.version && app.latest.number && isCurrentApp(app))
    ? apps.map(app => ({ ...app, latest: app.latest && { ...app.latest, notes: undefined } }))
    : undefined

const loadDetails = async (
  root: string, needed: DetailIndex[], page: ReadPage, assertCurrent: () => void, signal?: AbortSignal, registerBatch?: RegisterBatch,
) => {
  const details: DetailResults = new Map()
  signal?.throwIfAborted()
  if (!needed.length) return details
  const batches = Array.from({ length: Math.ceil(needed.length / batchSize) }, (_, index) =>
    needed.slice(index * batchSize, (index + 1) * batchSize))
  const complete = registerBatch && batches.map(registerBatch)
  const controller = new AbortController()
  let cursor = 0
  let failed = false
  let failure: unknown
  const fail = (error: unknown) => {
    if (failed) return
    failed = true
    failure = error
    complete?.forEach(resolve => resolve())
    controller.abort(error)
  }
  const cancel = () => fail(signal?.reason ?? cancelledCatalog())
  signal?.addEventListener("abort", cancel)
  if (signal?.aborted) cancel()
  const check = () => { controller.signal.throwIfAborted(); assertCurrent() }
  const worker = async () => {
    try {
      while (cursor < batches.length) {
        check()
        const index = cursor++
        const batch = batches[index]
        const parsed = await withCatalogPostSlot(async () => {
          check()
          const { data } = await page(`${root}/appDetails`, {
            method: "POST", useQueryProfile: true, signal: controller.signal,
            body: JSON.stringify({ apps: batch.map(({ appId }) => ({ appId })) }),
          })
          check()
          return parseCatalogDetails(data, batch.map(entry => entry.id))
        }, controller.signal, fail)
        check()
        for (const [id, apps] of parsed) details.set(id, apps)
        complete?.[index](parsed)
      }
    } catch (error) {
      fail(error)
    }
  }
  try {
    // Bound both local worker count and global in-flight POST count; no per-App tasks.
    await Promise.all(Array.from({ length: Math.min(batchWorkers, batches.length) }, worker))
    if (failed) throw failure
    check()
    return details
  } finally {
    signal?.removeEventListener("abort", cancel)
  }
}

const loadCatalogDetails = async (
  root: string, needed: DetailIndex[], page: ReadPage, assertCurrent: () => void,
  requests: DetailRequests, signal?: AbortSignal,
) => {
  const own: DetailIndex[] = []
  const borrowed: { entry: DetailIndex; request: Promise<TestFlightApp[] | undefined> }[] = []
  for (const entry of needed) {
    const key = detailKey(entry)
    const request = key ? requests.get(key) : undefined
    if (request) borrowed.push({ entry, request })
    else own.push(entry)
  }

  const registerBatch: RegisterBatch = batch => {
    let resolve: (details?: DetailResults) => void
    const result = new Promise<DetailResults | undefined>(done => { resolve = done })
    for (const entry of batch) {
      const key = detailKey(entry)
      if (key) requests.set(key, result.then(details => {
        const apps = shareableSummary(details?.get(entry.id))
        return !entry.buildId || latestBuild(iosApp(apps))?.id === entry.buildId ? apps : undefined
      }))
    }
    return details => resolve(details)
  }
  const ownDetails = loadDetails(root, own, page, assertCurrent, signal, registerBatch)
  if (!borrowed.length) return ownDetails
  const replies = Promise.all(borrowed.map(async ({ entry, request }) => ({ entry, apps: await request })))
  const [details, results] = await awaitWithAbort(Promise.all([ownDetails, replies]), signal, cancelledCatalog)
  signal?.throwIfAborted()
  assertCurrent()
  const retry: DetailIndex[] = []
  for (const { entry, apps } of results) {
    if (apps?.every(isCurrentApp)) details.set(entry.id, apps)
    else retry.push(entry)
  }
  if (retry.length) {
    for (const [id, apps] of await loadDetails(root, retry, page, assertCurrent, signal)) details.set(id, apps)
  }
  return details
}

const loadUpdateBuild = async (
  target: TestFlightBuildTarget,
  load: (target: TestFlightBuildTarget) => Promise<TestFlightBuild>,
  shared?: UpdateDetails,
) => {
  if (!shared) return load(target).catch(() => undefined)
  const key = JSON.stringify([target.appId, target.buildId])
  const pending = shared.builds.get(key)
  if (pending) {
    const build = await pending
    if (build) return build
    return load(target).catch(() => undefined)
  }
  const result = load(target).catch(() => undefined)
  shared.builds.set(key, result.then(build => build?.available && !isExpired(build.expiration)
    ? { ...build, notes: undefined } : undefined))
  return result
}

type UpdateNetwork = {
  page: ReadPage
  build: (target: TestFlightBuildTarget) => Promise<TestFlightBuild>
  signal?: AbortSignal
}

export type ResolveCatalogTargets = (session: Session, targets: TestFlightBuildTarget[], assertCurrent: () => void,
  network?: UpdateNetwork) => Promise<TestFlightApp[]>

export const resolveCatalogTargets = async (
  session: Session, targets: TestFlightBuildTarget[], assertCurrent: () => void,
  network?: UpdateNetwork, shared?: UpdateDetails,
): Promise<TestFlightApp[]> => {
  if (!targets.length) return []
  const store = await openCatalog(catalogScope(session))
  assertCurrent()
  const entries = entriesById(store.read())
  const cached = targets.map(({ appId, buildId }) => cachedTarget(entries.get(appId), buildId))
  const pending = targets.filter((_, index) => !cached[index])
  const hits = cached.filter(app => app !== undefined)
  if (!network || !pending.length) return hits

  const details = await loadCatalogDetails(`/v4/accounts/${segment(session.accountId)}`,
    pending.map(({ appId, buildId }) => ({ id: appId, appId: Number(appId), buildId })),
    network.page, assertCurrent, shared?.requests ?? new Map(), network.signal)
    .catch((error: unknown) => {
      assertCurrent()
      if (!hits.length) throw error
      return undefined
    })
  if (!details) return hits
  const resolved = await Promise.all(pending.map(async target => {
    const apps = details.get(target.appId) ?? entries.get(target.appId)?.apps
    const app = iosApp(apps)
    if (!app || !apps) return
    const reported = app.latest ?? app.unavailableLatest
    if (reported?.id === target.buildId && (app.buildExpired || isExpired(reported.expiration))) return
    const latest = latestBuild(app)
    const build = latest?.id === target.buildId ? latest : await loadUpdateBuild(target, network.build, shared)
    const card = withTarget(app, build)
    if (card && build) return { id: target.appId, apps, build, card }
  }))
  assertCurrent()
  const ready = resolved.filter(entry => entry !== undefined)
  if (ready.length) await store.mergeDetails(ready, assertCurrent)
  assertCurrent()
  return [...hits, ...ready.map(entry => entry.card)]
}

export const createUpdateCatalogResolver = (): ResolveCatalogTargets => {
  const shared: UpdateDetails = { requests: new Map(), builds: new Map() }
  return (session, targets, assertCurrent, network) => resolveCatalogTargets(session, targets, assertCurrent, network, shared)
}

export const loadCatalog = async (
  session: Session, page: ReadPage, assertCurrent: () => void, signal?: AbortSignal,
) => {
  catalogRefresh.count++
  try {
    return await refreshCatalog(session, page, assertCurrent, catalogRefresh.requests, signal)
  } finally {
    if (--catalogRefresh.count === 0) catalogRefresh.requests.clear()
  }
}

const refreshCatalog = async (
  session: Session, page: ReadPage, assertCurrent: () => void,
  requests: DetailRequests, signal?: AbortSignal,
) => {
  const check = () => { signal?.throwIfAborted(); assertCurrent() }
  check()
  const root = `/v4/accounts/${segment(session.accountId)}`
  const path = `${root}/apps`
  const store = await openCatalog(catalogScope(session))
  check()
  const savedSnapshot = store.read()
  const cached = savedSnapshot?.indexRevision ? savedSnapshot : undefined
  const first = await page(path, { signal, ifNoneMatch: cached?.etag ?? undefined })
  check()
  if (first.notModified && !cached?.etag) throw new Error(tr("TestFlight 返回了无缓存的未修改目录"))
  if (cached?.etag && (first.notModified || (!first.link && sameETag(cached.etag, first.etag))))
    return currentApps(cached)

  const follow = await followPages(first, async next => {
    check()
    const result = await page(path, { signal }, next)
    check()
    return result
  })
  check()
  const index = parseCatalogIndex([first, ...follow].flatMap(result => rows(result.data, "apps")))
  const saved = entriesById(cached)
  const needed = index.filter(entry => !entry.etag || saved.get(entry.id)?.etag !== entry.etag)
  const details = await loadCatalogDetails(root, needed, page, assertCurrent, requests, signal)
  const snapshot = {
    etag: follow.length ? null : first.etag,
    entries: index.map(({ id, etag }) => {
      const apps = details.get(id) ?? saved.get(id)?.apps
      if (!apps) throw new Error(tr("TestFlight 目录缺少已验证的 App 详情"))
      return { id, etag, apps }
    }),
  }
  check()
  const written = await store.write(snapshot, check)
  check()
  if (written && updateIdentityListeners.size) {
    const previousIds = updateIdentities(cached)
    const nextIds = updateIdentities(snapshot)
    if (previousIds.size !== nextIds.size || [...nextIds].some(([bundle, id]) => previousIds.get(bundle) !== id))
      updateIdentityListeners.forEach(listener => listener(session.account))
  }
  return currentApps(snapshot)
}
