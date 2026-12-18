import type { AbortSignal } from "scripting"
import type { RSDConnection } from "../transport/connection"
import { checkIn, isPlistDictionary } from "./wire/plist"

export type InstalledAppRecord = {
  bundleId?: string
  displayName?: string
  name?: string
  version?: string
  build?: string
  storeMetadata?: Uint8Array
}
export type DeviceInstallProgress = { percent?: number; status?: string }
export type DeviceInstallResult =
  | { kind: "complete" }
  | { kind: "rejected"; code: string; description?: string }
  | { kind: "unknown"; cause: unknown }

export const installationProxyService = "com.apple.mobile.installation_proxy.shim.remote"
const browseTimeout = 8_000
const installTimeout = 10_000
const installResultTimeout = 300_000
const attributes = ["CFBundleIdentifier", "CFBundleDisplayName", "CFBundleName", "CFBundleShortVersionString", "CFBundleVersion", "iTunesMetadata"]
const asString = (value: unknown) => typeof value === "string" ? value : undefined

export const browseInstalledApps = async (
  socket: RSDConnection,
  signal?: AbortSignal,
): Promise<InstalledAppRecord[] | undefined> => {
  const connection = await checkIn(socket, signal, browseTimeout, 8 * 1024 * 1024)
  await connection.writePlist({
    Command: "Browse", ClientOptions: { ApplicationType: "User", ReturnAttributes: attributes },
  }, browseTimeout, signal)
  const deadline = Date.now() + browseTimeout
  const installed: InstalledAppRecord[] = []
  while (Date.now() < deadline) {
    const reply = await connection.readPlist(Math.max(1, deadline - Date.now()), signal)
    if (!isPlistDictionary(reply) || "Error" in reply) return
    const records = Array.isArray(reply.CurrentList) ? reply.CurrentList : []
    for (const record of records) {
      if (!isPlistDictionary(record)) continue
      installed.push({
        bundleId: asString(record.CFBundleIdentifier),
        displayName: asString(record.CFBundleDisplayName),
        name: asString(record.CFBundleName),
        version: asString(record.CFBundleShortVersionString),
        build: asString(record.CFBundleVersion),
        storeMetadata: record.iTunesMetadata instanceof Uint8Array ? record.iTunesMetadata : undefined,
      })
    }
    if (reply.Status === "Complete") return installed
  }
}

export const installStagedPackage = async (
  socket: RSDConnection,
  remotePath: string,
  signal: AbortSignal,
  onProgress: (progress: DeviceInstallProgress) => void,
  beforeSubmit?: () => Promise<void>,
): Promise<DeviceInstallResult> => {
  const connection = await checkIn(socket, signal, installTimeout)
  signal.throwIfAborted()
  onProgress({})
  await beforeSubmit?.()
  signal.throwIfAborted()
  try {
    await connection.writePlist({
      Command: "Install", PackagePath: remotePath, ClientOptions: { PackageType: "Customer" },
    }, installTimeout)
    const deadline = Date.now() + installResultTimeout
    while (Date.now() < deadline) {
      const reply = await connection.readPlist(Math.max(1, deadline - Date.now()))
      if (!isPlistDictionary(reply)) return { kind: "unknown", cause: new Error("RSD_INSTALL_INVALID_REPLY") }
      if (reply.Error) {
        return { kind: "rejected", code: String(reply.Error),
          description: reply.ErrorDescription == null ? undefined : String(reply.ErrorDescription) }
      }
      if (reply.Status === "Complete") return { kind: "complete" }
      const percent = typeof reply.PercentComplete === "number" &&
        Number.isFinite(reply.PercentComplete) && reply.PercentComplete >= 0 && reply.PercentComplete <= 100
        ? reply.PercentComplete : undefined
      const status = typeof reply.Status === "string" ? reply.Status : undefined
      if (!signal.aborted) onProgress({ percent, status })
    }
    return { kind: "unknown", cause: new Error("RSD_INSTALL_RESULT_TIMEOUT") }
  } catch (cause) {
    return { kind: "unknown", cause }
  }
}
