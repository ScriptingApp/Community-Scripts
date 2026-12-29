import type { AbortSignal } from "scripting"
import { plist } from "../../../../utils/plist"
import { readInstalledApps, type InstalledAppRecord } from "../../../rsd"

export type InstalledTestFlightApp = {
  bundleId: string
  name?: string
  account?: string
  version: string
  build: string
}

const readInstalledApp = ({ storeMetadata, bundleId, displayName, name, version, build }: InstalledAppRecord): InstalledTestFlightApp | undefined => {
  if (!storeMetadata?.length || !bundleId || !version || !build) return

  try {
    const metadata = plist.parse(storeMetadata) as {
      distributorInfo?: { distributorID?: string }
      betaExternalVersionIdentifier?: number
      tf?: boolean
      appleId?: string
      "com.apple.iTunesStore.downloadInfo"?: { accountInfo?: { AppleID?: string } }
    } | null
    const beta = metadata?.betaExternalVersionIdentifier
    const hasBetaIdentifier = typeof beta === "number" && Number.isSafeInteger(beta) && beta > 0
    if (metadata?.distributorInfo?.distributorID !== "com.apple.TestFlight" && !hasBetaIdentifier) return
    const nativeAccount = metadata?.["com.apple.iTunesStore.downloadInfo"]?.accountInfo?.AppleID
    const owner = metadata?.tf === true ? metadata.appleId || nativeAccount : nativeAccount
    const account = typeof owner === "string" ? owner.trim() : ""
    const title = displayName?.trim() || name?.trim()
    return { bundleId, ...(title && { name: title }), ...(account && { account }), version, build }
  } catch {
    return undefined
  }
}

export const readInstalledTestFlightApps = async (startupSignal?: AbortSignal) => {
  if (Device.isiOSAppOnMac || startupSignal?.aborted) return
  const scan = await readInstalledApps(startupSignal)
  if (!scan) return
  const apps = scan.apps.flatMap(record => {
    const app = readInstalledApp(record)
    return app ? [app] : []
  })
  return { apps, isCurrent: scan.isCurrent }
}
