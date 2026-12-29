import type { AbortSignal } from "scripting"
import { testFlightAccountKey as accountKey, isNewerTestFlightBuild, readInstalledTestFlightApps, TestFlightService,
  type InstalledTestFlightApp, type TestFlightApp, type TestFlightBuild, type TestFlightBuildTarget } from "../appleStore"
import { onRsdConnectionChanged, onRsdPairingChanged } from "../rsd"

export { onNativeInstallComplete as onTestFlightInstallationComplete } from "../install"
export { isNewerTestFlightBuild, onTestFlightUpdateIdentitiesChanged } from "../appleStore"
export type { InstalledTestFlightApp } from "../appleStore"

export const onTestFlightDeviceChanged = (listener: (change: "pairing" | "disconnected") => void) => {
  const stopPairing = onRsdPairingChanged(() => listener("pairing"))
  const stopConnection = onRsdConnectionChanged(active => {
    if (!active) listener("disconnected")
  })
  return () => { stopConnection(); stopPairing() }
}

type UpdateApp = TestFlightApp & { latest: TestFlightBuild }
type ConfirmedUpdate = { account: string; app: UpdateApp }
type DownloadOption = { account: string; iphoneCompatible: boolean }
export type TestFlightUpdateTarget = TestFlightBuildTarget & { account: string; installedAccount: string | null; bundleId: string }
export type TestFlightUpdate = {
  app: UpdateApp
  installedAccount: string | null
  downloadOptions: [DownloadOption, ...DownloadOption[]]
}

type InstalledByBundle = Map<string, InstalledTestFlightApp>

const installedOwnerKey = (account?: string | null) => account ? accountKey(account) : null

const checkAccount = async (
  account: string, installed: InstalledByBundle,
  signal: AbortSignal, load: () => Promise<TestFlightApp[]>,
): Promise<ConfirmedUpdate[]> => {
  const candidates = await load().catch(() => [])
  signal.throwIfAborted()
  return candidates.flatMap(app => {
    const local = installed.get(app.bundleId.toLowerCase())
    const latest = app.latest
    if (!local || !latest || !isNewerTestFlightBuild(latest, local)) return []
    return [{ account, app: { ...app, latest } }]
  })
}

const groupUpdates = (confirmed: ConfirmedUpdate[], installed: InstalledByBundle): TestFlightUpdate[] => {
  const byBundle = new Map<string, [ConfirmedUpdate, ...ConfirmedUpdate[]]>()
  for (const update of confirmed) {
    const bundle = update.app.bundleId.toLowerCase()
    const group = byBundle.get(bundle)
    if (group) group.push(update)
    else byBundle.set(bundle, [update])
  }
  return [...installed].flatMap(([bundle, local]) => {
    const group = byBundle.get(bundle)
    if (!group) return []
    const installedAccount = local.account ?? null
    const owner = installedOwnerKey(installedAccount)
    const original = group.find(({ account }) => accountKey(account) === owner)
    const newest = original ?? group.reduce((selected, candidate) => {
      const { version, number } = selected.app.latest
      return isNewerTestFlightBuild(candidate.app.latest, { version, build: number }) ? candidate : selected
    })
    const build = newest.app.latest
    const matching = group.filter(({ app }) =>
      app.id === newest.app.id && app.latest.id === build.id && app.latest.number === build.number)
    const [first, ...remaining] = matching.map(({ account, app }) => ({ account, iphoneCompatible: app.latest.available }))
    if (!first) return []
    const app = matching.find(candidate => candidate.app.latest.available)?.app ?? newest.app
    return [{ app, installedAccount, downloadOptions: [first, ...remaining] }]
  })
}

export const listTestFlightUpdates = async (
  accounts: string[], installed: InstalledTestFlightApp[],
  signal: AbortSignal, cachedTargets?: TestFlightUpdateTarget[],
): Promise<TestFlightUpdate[]> => {
  const signedIn = new Set(TestFlightService.accounts().map(accountKey))
  const eligible = accounts.filter(account => signedIn.has(accountKey(account)))
  const byBundle: InstalledByBundle = new Map(installed.map(app => [app.bundleId.toLowerCase(), app]))
  if (cachedTargets) {
    const cached = await Promise.all(eligible.map(account => {
      const owner = accountKey(account)
      const local: InstalledByBundle = new Map()
      const targets = cachedTargets.filter(target => {
        if (accountKey(target.account) !== owner) return false
        const bundle = target.bundleId.toLowerCase()
        const app = byBundle.get(bundle)
        if (!app || installedOwnerKey(app.account) !== installedOwnerKey(target.installedAccount)) return false
        local.set(bundle, app)
        return true
      })
      if (!local.size) return []
      return checkAccount(account, local, signal, () =>
        new TestFlightService(account).readCachedUpdates(targets, signal))
    }))
    signal.throwIfAborted()
    return groupUpdates(cached.flat(), byBundle)
  }

  const lookup = TestFlightService.createUpdateBatch(signal)
  const confirmed = await Promise.all(eligible.map(account =>
    checkAccount(account, byBundle, signal, () => lookup(account, installed))))
  signal.throwIfAborted()
  return groupUpdates(confirmed.flat(), byBundle)
}

export const checkInstalledTestFlightUpdates = async (
  accounts: string[], signal: AbortSignal, cachedTargets?: TestFlightUpdateTarget[],
  onInstalled?: (installed: InstalledTestFlightApp[] | undefined) => void,
) => {
  const scan = await readInstalledTestFlightApps(cachedTargets === undefined ? signal : undefined)
  signal.throwIfAborted()
  if (!scan?.isCurrent()) {
    onInstalled?.(undefined)
    return
  }
  onInstalled?.(scan.apps)
  const updates = scan.apps.length && accounts.length ? await listTestFlightUpdates(accounts, scan.apps, signal, cachedTargets) : []
  return { updates, isCurrent: scan.isCurrent }
}
