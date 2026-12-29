import type { DownloadTaskDown } from "../../hooks/useAppsState"
import { plist } from "../../utils/plist"
import { readTestFlightPlist } from "../../utils/readTestFlightPlist"
import { tr } from "../../localization"
import { getIPAAppRoot, getSinfDestinations } from "./ipaLayout"

export type TestFlightAuthorization = {
  sinf: string
  iTunesMetadata?: Record<string, unknown>
}

export const readTestFlightSinf = (source: string) => {
  if (!source.trimStart().startsWith("<"))
    return Data.fromBase64String(source.replace(/\s/g, ""))

  const value = plist.parse(source) as { sinfs?: { sinf: string | Uint8Array }[] }
  const bytes = value.sinfs?.length === 1 ? value.sinfs[0].sinf : undefined
  if (typeof bytes === "string") return Data.fromBase64String(bytes.replace(/\s/g, ""))
  return bytes instanceof Uint8Array ? Data.fromUint8Array(bytes) : null
}

const putEntry = async (archive: Archive, entries: ReadonlySet<string>, path: string, data: Data) => {
  if (entries.has(path)) await archive.removeEntry(path)
  await archive.addFileEntry(path, data.size, (offset, length) => data.slice(offset, offset + length))
}

const omitNullFields = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.filter(item => item != null).map(omitNullFields)
  if (!value || typeof value !== "object") return value
  return Object.fromEntries(Object.entries(value).flatMap(([key, item]) =>
    item == null ? [] : [[key, omitNullFields(item)]]))
}

export const buildTestFlightMetadata = (down: DownloadTaskDown, input?: Record<string, unknown>) => {
  const betaVersion = input?.betaExternalVersionId
  const betaExternalVersionIdentifier = typeof betaVersion === "number" ||
    (typeof betaVersion === "string" && /^\d+$/.test(betaVersion)) ? Number(betaVersion) : 0
  return omitNullFields({
    ...input,
    ...(Number.isSafeInteger(betaExternalVersionIdentifier) && betaExternalVersionIdentifier > 0
      ? { betaExternalVersionIdentifier } : {}),
    tf: true,
    itemId: Number(down.id),
    externalVersionId: down.externalVersionId,
    bundleDisplayName: down.name,
    bundleShortVersionString: down.displayVersion,
    softwareVersionBundleId: down.bundleId,
    softwareIcon57x57URL: down.icon ?? "",
    appleId: down.accountEmail,
  }) as Record<string, unknown>
}

export const writeTestFlightAuthorization = async (
  archive: Archive, down: DownloadTaskDown, authorization: TestFlightAuthorization,
) => {
  const entries = new Set(archive.getEntryPaths())
  const root = getIPAAppRoot(entries)
  const manifestPath = `${root}SC_Info/Manifest.plist`
  if (!entries.has(manifestPath)) throw new Error(tr("TestFlight 包缺少主 App 的 Manifest.plist"))
  const destinations = getSinfDestinations(root, await readTestFlightPlist(archive, manifestPath))
  const sinf = readTestFlightSinf(authorization.sinf)
  if (!sinf?.size) throw new Error(tr("TestFlight 下载响应缺少有效 SINF"))
  const metadata = Data.fromRawString(String(plist.build(buildTestFlightMetadata(down, authorization.iTunesMetadata))))
  if (!metadata) throw new Error(tr("无法生成 TestFlight IPA 元数据"))

  for (const path of destinations) await putEntry(archive, entries, path, sinf)
  await putEntry(archive, entries, "iTunesMetadata.plist", metadata)
}
