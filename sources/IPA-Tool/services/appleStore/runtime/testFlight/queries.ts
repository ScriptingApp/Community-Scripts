import type { AbortSignal } from "scripting"
import { tr } from "../../../../localization"
import type { TestFlightBuildTarget } from "../../types"
import { loadCatalog, type ResolveCatalogTargets, type TestFlightUpdateInput } from "./catalog"
import { parseAppInfo, parseBuild, parseBuildInfo, parseVersion, rows } from "./models"
import { appPath, followPages, record, segment, text, type Session } from "./protocol"
import { assertCurrentSession, queryInSession, readSessionPage } from "./sessionRequests"

export const requestCatalog = (session: Session, signal?: AbortSignal) =>
  loadCatalog(session, (path, init, next) => readSessionPage(session, path, init, next),
    () => assertCurrentSession(session, signal), signal)

const uniqueBy = <Value,>(values: (Value | undefined)[], key: (value: Value) => string) => {
  const unique = new Map<string, Value>()
  for (const value of values) {
    if (!value) continue
    const identity = key(value)
    if (!unique.has(identity)) unique.set(identity, value)
  }
  return [...unique.values()]
}

const readList = async (session: Session, path: string, key: string) => {
  const first = await readSessionPage(session, path)
  const follow = await followPages(first, next => readSessionPage(session, path, undefined, next))
  return [first, ...follow].flatMap(page => rows(page.data, key))
}

export const queryAppInfo = (account: string, appId: string) =>
  queryInSession(account, ["app", appId], async session =>
    parseAppInfo((await readSessionPage(session, appPath(session, appId, 3))).data, appId))

export const queryVersions = (account: string, appId: string, platform: string) =>
  queryInSession(account, ["versions", appId, platform], async session => {
    const path = `${appPath(session, appId)}/platforms/${segment(platform)}/trains`
    const versions = (await readList(session, path, "trains")).map(parseVersion)
    return [...new Set(versions.filter((version): version is string => !!version))]
  })

export const queryBuilds = (account: string, appId: string, platform: string, version: string) =>
  queryInSession(account, ["builds", appId, platform, version], async session => {
    const path = `${appPath(session, appId)}/platforms/${segment(platform)}/trains/${segment(version)}/builds`
    const values = await readList(session, path, "builds")
    return uniqueBy(values.map(value => parseBuild(value, version)), build => build.id)
  })

const requestBuildInfo = async (session: Session, appId: string, buildId: string, signal?: AbortSignal) => {
  const path = `${appPath(session, appId)}/builds/${segment(buildId)}`
  const { data } = await readSessionPage(session, path, signal ? { signal } : undefined)
  return parseBuildInfo(data, appId, buildId)
}

export const queryBuildInfo = (account: string, appId: string, buildId: string) =>
  queryInSession(account, ["build", appId, buildId], session => requestBuildInfo(session, appId, buildId))

export const requestUpdates = async (session: Session, installed: TestFlightUpdateInput[], signal: AbortSignal,
  resolveTargets: ResolveCatalogTargets) => {
  const assertCurrent = () => assertCurrentSession(session, signal)
  const allowed = new Set(installed.map(app => String(app.appAdamId)))

  const installedApps = installed.map(({ appAdamId, bundleId, version, build }) => ({
    appAdamId, bundleId, cfShortVersion: version, cfBundleVersion: build, appPlatform: "ios",
  }))
  const path = `/v4/accounts/${segment(session.accountId)}/updatableApps`
  const { data } = await readSessionPage(session, path,
    { method: "POST", useQueryProfile: true, signal, body: JSON.stringify({ installedApps }) })
  const targets = uniqueBy(rows(data, "updatableApps").map(item => {
    const { appAdamId, buildId: value } = record(item)
    const appId = text(appAdamId)
    const buildId = text(value)
    if (!appId || !buildId || !/^[1-9]\d*$/.test(buildId)) throw new Error(tr("TestFlight 返回的更新构建无效"))
    return allowed.has(appId) ? { appId, buildId } : undefined
  }), target => target.appId)
  return resolveTargets(session, targets, assertCurrent, {
    signal,
    page: (path, init, next) => readSessionPage(session, path, init, next),
    build: ({ appId, buildId }) => requestBuildInfo(session, appId, buildId, signal),
  })
}
