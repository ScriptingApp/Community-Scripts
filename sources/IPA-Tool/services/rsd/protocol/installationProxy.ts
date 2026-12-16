import type { AbortSignal } from "scripting"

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

const serviceName = "com.apple.mobile.installation_proxy.shim.remote"
const browseTimeout = 8_000
const installTimeout = 10_000
const installResultTimeout = 300_000
const attributes = ["CFBundleIdentifier", "CFBundleDisplayName", "CFBundleName", "CFBundleShortVersionString", "CFBundleVersion", "iTunesMetadata"]
const isDictionary = (value: DeviceServices.PlistValue | null): value is Record<string, DeviceServices.PlistValue> =>
  !!value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date) && !(value instanceof Uint8Array)
const asString = (value: DeviceServices.PlistValue | undefined) => typeof value === "string" ? value : undefined

export const browseInstalledApps = async (
  session: DeviceServices.RSDSession,
  signal?: AbortSignal,
): Promise<InstalledAppRecord[] | undefined> => {
  const { connection } = await session.openService({
    serviceName, timeout: browseTimeout, maximumFrameBytes: 8 * 1024 * 1024,
  })
  signal?.throwIfAborted()
  await connection.writePlist({
    Command: "Browse", ClientOptions: { ApplicationType: "User", ReturnAttributes: attributes },
  }, { timeout: browseTimeout })
  const deadline = Date.now() + browseTimeout
  const installed: InstalledAppRecord[] = []
  while (Date.now() < deadline) {
    const reply = await connection.readPlist({ timeout: Math.max(1, deadline - Date.now()) })
    signal?.throwIfAborted()
    if (!isDictionary(reply) || "Error" in reply) return
    if (Array.isArray(reply.CurrentList)) {
      for (const record of reply.CurrentList) {
        if (!isDictionary(record)) continue
        installed.push({
          bundleId: asString(record.CFBundleIdentifier),
          displayName: asString(record.CFBundleDisplayName),
          name: asString(record.CFBundleName),
          version: asString(record.CFBundleShortVersionString),
          build: asString(record.CFBundleVersion),
          storeMetadata: record.iTunesMetadata instanceof Uint8Array ? record.iTunesMetadata : undefined,
        })
      }
    }
    if (reply.Status === "Complete") return installed
  }
}

export const installStagedPackage = async (
  session: DeviceServices.RSDSession,
  remotePath: string,
  signal: AbortSignal,
  onProgress: (progress: DeviceInstallProgress) => void,
): Promise<DeviceInstallResult> => {
  const { connection } = await session.openService({ serviceName, timeout: installTimeout })
  signal.throwIfAborted()
  onProgress({})
  signal.throwIfAborted()
  try {
    await connection.writePlist({
      Command: "Install", PackagePath: remotePath, ClientOptions: { PackageType: "Customer" },
    }, { timeout: installTimeout })
    const deadline = Date.now() + installResultTimeout
    while (Date.now() < deadline) {
      const reply = await connection.readPlist({ timeout: Math.max(1, deadline - Date.now()) })
      if (!isDictionary(reply)) return { kind: "unknown", cause: new Error("RSD_INSTALL_INVALID_REPLY") }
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
