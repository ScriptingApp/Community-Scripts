import type { AbortSignal } from "scripting"
import { tr } from "../../../localization"
import type { LoginParams } from "../runtime/nativeLogin"
import type { InstalledTestFlightApp } from "../runtime/testFlight/installedApps"
import {
  createUpdateCatalogResolver, readCachedCatalog, readInstalledUpdateInputs, resolveCatalogTargets,
} from "../runtime/testFlight/catalog"
import { requestDownloadDescriptor } from "../runtime/testFlight/downloadDescriptor"
import { canRequestTestFlightBuild, isExpired, supportsTestFlightIPADownload } from "../runtime/testFlight/models"
import { queryAppInfo, queryBuildInfo, queryBuilds, queryVersions, requestCatalog, requestUpdates } from "../runtime/testFlight/queries"
import { assertCurrentSession, clearQueryCache } from "../runtime/testFlight/sessionRequests"
import { accountKey, accounts, login, removeAccountData, requireSession, signedInGeneration } from "../runtime/testFlight/sessions"
import type { TestFlightApp, TestFlightBuild, TestFlightBuildTarget, TestFlightDownload } from "../types"
import type { TestFlightEnvironment } from "../../../types/TestFlightEnvironment"

const currentAvailability = (build: TestFlightBuild) =>
  isExpired(build.expiration) ? { ...build, available: false } : build

export class TestFlightService {
  static async login(params: LoginParams, signal?: AbortSignal): Promise<void> {
    await login(params, signal)
    clearQueryCache(params.appleId)
  }

  static accounts(includeInvalid = false): string[] {
    return accounts(includeInvalid)
  }

  static accountRevision(account: string): string | undefined {
    return signedInGeneration(account)
  }

  static async deleteAccount(account: string): Promise<void> {
    await removeAccountData(account)
    clearQueryCache(account)
  }

  static createUpdateBatch(signal: AbortSignal) {
    const resolveTargets = createUpdateCatalogResolver()
    return async (account: string, installed: InstalledTestFlightApp[]) => {
      signal.throwIfAborted()
      const session = requireSession(account)
      const matched = await readInstalledUpdateInputs(session, installed)
      assertCurrentSession(session, signal)
      return matched.length ? requestUpdates(session, matched, signal, resolveTargets) : []
    }
  }

  readonly #account: string
  constructor(account: string) {
    this.#account = accountKey(account)
  }

  async readCachedApps(signal?: AbortSignal): Promise<TestFlightApp[] | undefined> {
    signal?.throwIfAborted()
    const session = requireSession(this.#account)
    const apps = await readCachedCatalog(session)
    assertCurrentSession(session, signal)
    return apps
  }

  async listApps(signal?: AbortSignal, refresh = false): Promise<TestFlightApp[]> {
    signal?.throwIfAborted()
    const session = requireSession(this.#account)
    if (refresh) clearQueryCache(this.#account)
    return requestCatalog(session, signal)
  }

  async readCachedUpdates(targets: TestFlightBuildTarget[], signal: AbortSignal): Promise<TestFlightApp[]> {
    signal.throwIfAborted()
    if (!targets.length) return []
    const session = requireSession(this.#account)
    return resolveCatalogTargets(session, targets, () => assertCurrentSession(session, signal))
  }

  async getAppInfo(appId: string): Promise<TestFlightApp> {
    const app = await queryAppInfo(this.#account, appId)
    return app.latest && isExpired(app.latest.expiration) ? { ...app, latest: undefined } : app
  }

  listVersions(appId: string, platform: string): Promise<string[]> {
    return queryVersions(this.#account, appId, platform)
  }

  async listBuilds(appId: string, platform: string, version: string): Promise<TestFlightBuild[]> {
    const builds = await queryBuilds(this.#account, appId, platform, version)
    return builds.map(currentAvailability)
  }

  async getBuildInfo(appId: string, buildId: string): Promise<TestFlightBuild> {
    const build = await queryBuildInfo(this.#account, appId, buildId)
    return currentAvailability(build)
  }

  async getDownloadInfo(app: TestFlightApp, build: TestFlightBuild, environment: TestFlightEnvironment,
    signal?: AbortSignal): Promise<TestFlightDownload> {
    signal?.throwIfAborted()
    const session = requireSession(this.#account)
    if (!supportsTestFlightIPADownload(app)) throw new Error(tr("当前仅支持下载 iOS 格式的 Beta 包"))
    if (!canRequestTestFlightBuild(build, environment)) throw new Error(tr("此 TestFlight 构建不可下载"))
    return requestDownloadDescriptor(session, app.id, build.id, environment, signal)
  }
}
