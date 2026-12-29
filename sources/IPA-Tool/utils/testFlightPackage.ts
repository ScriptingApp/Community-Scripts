import { ipaPath } from "./downloadPaths"
import { readArchivePlist, readTestFlightPlist } from "./readTestFlightPlist"
import { taskTestFlightFingerprint, testFlightFingerprint, testFlightPackageEnvironments, type TestFlightPackageIdentity } from "./testFlightIdentity"
import { tr } from "../localization"

const readPackageIdentity = (path: string) => {
  try {
    return readArchivePlist<Record<string, unknown>>(Archive.openForMode(path, "read"), "iTunesMetadata.plist")
  } catch {
    return undefined
  }
}

export const hasTestFlightMarker = (metadata?: Record<string, unknown>) => {
  const beta = metadata?.betaExternalVersionIdentifier
  const version = typeof beta === "string" && /^\d+$/.test(beta) ? Number(beta) : beta
  return (typeof version === "number" && Number.isSafeInteger(version) && version > 0) || metadata?.tf === true
}

export const isTestFlightPackage = (path: string) => hasTestFlightMarker(readPackageIdentity(path))

const metadataId = (value: unknown) => typeof value === "string" || typeof value === "number" ? String(value) : undefined

export const readTestFlightMainApp = async (archive: Archive) => {
  const path = archive.getEntryPaths().find(entry => /^Payload\/[^/]+\.app\/(?:Contents\/)?Info\.plist$/.test(entry))
  if (!path) throw new Error(tr("TF 包缺少主 App 的 Info.plist"))
  return { path, info: await readTestFlightPlist<Record<string, unknown>>(archive, path) }
}

export const testFlightIdentityFromInfo = (info: Record<string, unknown>, metadata: Record<string, unknown>) => ({
  tf: true as const,
  tfAppId: metadataId(metadata.itemId),
  externalVersionId: metadataId(metadata.externalVersionId),
  buildNumber: metadataId(info.CFBundleVersion)?.trim(),
  tfEnvironment: testFlightPackageEnvironments(info),
})

export const scannedTestFlightFingerprint = (file: Omit<TestFlightPackageIdentity, "id"> & { tfAppId?: string }) =>
  testFlightFingerprint({ ...file, id: file.tfAppId })

const matchesTestFlightFingerprint = async (path: string, fingerprint?: string) => {
  if (!fingerprint || !FileManager.existsSync(path)) return false
  try {
    const archive = Archive.openForMode(path, "read")
    const metadata = readArchivePlist<Record<string, unknown>>(archive, "iTunesMetadata.plist")
    return hasTestFlightMarker(metadata) &&
      scannedTestFlightFingerprint(testFlightIdentityFromInfo((await readTestFlightMainApp(archive)).info, metadata)) === fingerprint
  } catch {
    return false
  }
}

export const hasTestFlightBuild = (down: Parameters<typeof ipaPath>[0], path = ipaPath(down)) =>
  matchesTestFlightFingerprint(path, taskTestFlightFingerprint(down))

export const hasScannedTestFlightBuild = (file: Parameters<typeof scannedTestFlightFingerprint>[0], path: string) =>
  matchesTestFlightFingerprint(path, scannedTestFlightFingerprint(file))
