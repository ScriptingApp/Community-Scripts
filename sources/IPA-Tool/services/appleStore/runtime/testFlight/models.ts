import { record, text } from "./protocol"
import type { TestFlightApp, TestFlightBuild, TestFlightDownload } from "../../types"
import { defaultTestFlightEnvironment, type TestFlightEnvironment } from "../../../../types/TestFlightEnvironment"
import { tr } from "../../../../localization"

export type TestFlightCatalogIndexEntry = { id: string; appId: number; etag: string | null }

export const rows = (value: unknown, key: string): unknown[] => {
  const list = Array.isArray(value) ? value : record(value)[key]
  if (!Array.isArray(list)) throw new Error(tr("TestFlight 返回的列表格式无效"))
  return list
}

const size = (value: unknown) => {
  const number = Number(text(value))
  return Number.isSafeInteger(number) && number > 0 ? number : 0
}

export const isExpired = (expiration?: string) =>
  expiration !== undefined && !(Date.parse(expiration) > Date.now())

export const isCurrentApp = (app: TestFlightApp) =>
  !app.buildExpired && !isExpired(app.buildExpiration ?? app.latest?.expiration)

export const supportsTestFlightIPADownload = (app: TestFlightApp) => app.platform.toLowerCase() === "ios"

export const canRequestTestFlightBuild = (build: TestFlightBuild, environment: TestFlightEnvironment) =>
  !isExpired(build.expiration) && (build.available ||
    (build.deviceIncompatible === true && environment !== defaultTestFlightEnvironment))

export const parseBuild = (value: unknown, version?: string): TestFlightBuild | undefined => {
  const build = record(value)
  const id = text(build.id)
  if (!id) return
  const expiration = text(build.expiration)
  const bytes = size(build.fileSize)
  const eligible = !isExpired(expiration) && !build.buildRemovalType && build.launchProhibited !== true && build.available !== false
  const compatible = [build.compatible, build.platformCompatible, build.hardwareCompatible, build.osCompatible]
    .every(flag => flag !== false)
  return {
    id,
    version: text(build.cfBundleShortVersion) ?? version ?? "",
    number: text(build.cfBundleVersion) ?? "",
    size: bytes,
    available: bytes > 0 && eligible && compatible,
    ...(eligible && !compatible ? { deviceIncompatible: true } : {}),
    ...(eligible && compatible && !bytes ? { availabilityPending: true } : {}),
    notes: typeof build.whatsNew === "string" ? build.whatsNew.trim() || undefined : undefined,
    expiration,
  }
}

const artwork = (app: Record<string, unknown>, build: Record<string, unknown>) => {
  const icon = record(build.iconAsset)
  const token = text(icon.lgToken) ?? text(icon.token)
  const primary = record(record(build.iconSet).primaryIcon)
  return [text(icon.url), text(icon.templateUrl), text(build.iconUrl), text(primary.url),
    text(app.iconUrl), token && `https://is1-ssl.mzstatic.com/image/thumb/${token}/180x180bb.png`]
    .map(url => url?.replace(/\{w\}|\{h\}/g, "180").replace(/\{f\}/g, "png"))
    .find(url => url?.startsWith("https://"))
}

const platformOrder = ["ios", "osx", "macos", "appletvos", "tvos", "watchos", "xros", "visionos"]
const rank = (platform: string) => {
  const index = platformOrder.indexOf(platform.toLowerCase())
  return index < 0 ? platformOrder.length : index
}

// Observed server field: platforms[].lastUpdated. Never substitute local fetch time.
const updatedAt = (value: unknown): string | undefined => {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ||
      !Number.isFinite(Date.parse(value))) return
  return value
}

export const parseApps = (value: unknown): TestFlightApp[] => {
  const app = record(value)
  const platforms = Array.isArray(app.platforms) && app.platforms.length ? app.platforms : [app]
  const candidates = platforms.map(value => {
    const entry = record(value)
    const build = record(entry.build)
    const platform = text(value === app ? entry.platform : entry.name) ?? text(build.platform) ?? "unknown"
    return { build, platform, latest: parseBuild(build), updatedAt: updatedAt(entry.lastUpdated) }
  }).sort((first, second) => Number(!!second.latest?.available) - Number(!!first.latest?.available) ||
    rank(first.platform) - rank(second.platform))
  const id = text(app.appAdamId) ?? text(app.appId) ??
    candidates.map(candidate => text(candidate.build.appAdamId)).find(Boolean)
  if (!id) return []
  const bundleId = text(app.bundleId) ?? candidates.map(candidate => text(candidate.build.bundleId)).find(Boolean) ?? ""
  return candidates.map(({ build, platform, latest, updatedAt }) => ({
    id,
    name: text(app.name) ?? (bundleId || id),
    bundleId,
    providerName: typeof build.providerName === "string" ? build.providerName.trim() || undefined : undefined,
    description: typeof build.description === "string" ? build.description.trim() || undefined : undefined,
    icon: artwork(app, build),
    platform,
    updatedAt,
    buildExpiration: latest?.expiration,
    buildExpired: text(build.buildRemovalType)?.toLowerCase() === "expired" || undefined,
    latest: latest?.available ? latest : undefined,
    unavailableLatest: latest?.available === false ? latest : undefined,
  }))
}

export const parseCatalogIndex = (values: unknown[]): TestFlightCatalogIndexEntry[] => {
  const seen = new Set<string>()
  const index: TestFlightCatalogIndexEntry[] = []
  for (const value of values) {
    const item = record(value)
    const id = text(item.appId)
    const appId = Number(id)
    if (!id || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(appId) || seen.has(id))
      throw new Error(tr("TestFlight App 索引包含无效或重复编号"))
    seen.add(id)
    if (item.etag !== undefined && item.etag !== null &&
        (typeof item.etag !== "string" || !item.etag.trim() || /[\r\n\0]/.test(item.etag)))
      throw new Error(tr("TestFlight App 索引包含无效 ETag"))
    if (item.isTester !== false && text(item.name))
      index.push({ id, appId, etag: typeof item.etag === "string" ? item.etag : null })
  }
  return index
}

/** Validate a complete batch before making any of its entries cacheable. */
export const parseCatalogDetails = (data: unknown, requestedIds: string[]): Map<string, TestFlightApp[]> => {
  const pending = new Set(requestedIds)
  const result = new Map<string, TestFlightApp[]>()
  for (const value of rows(data, "apps")) {
    const detail = record(value)
    const id = text(detail.appAdamId)
    if (!id || !pending.delete(id) || !Array.isArray(detail.platforms))
      throw new Error(tr("TestFlight 返回的 App 详情与列表不匹配"))
    const platforms = new Set<string>()
    for (const value of detail.platforms) {
      const entry = record(value)
      const build = record(entry.build)
      const platform = text(entry.name) ?? text(build.platform)
      const buildAppId = text(build.appAdamId)
      if (!platform || platforms.has(platform.toLowerCase()) || (buildAppId && buildAppId !== id))
        throw new Error(tr("TestFlight 返回的 App 平台详情无效"))
      platforms.add(platform.toLowerCase())
    }
    // An empty platforms array is an explicit empty result, not a synthetic unknown platform.
    result.set(id, detail.previouslyTested === true || !detail.platforms.length
      ? [] : parseApps(detail))
  }
  if (pending.size) throw new Error(tr("TestFlight 返回的 App 详情不完整"))
  return result
}

export const parseVersion = (value: unknown) => {
  const train = record(value)
  return text(value) ?? text(train.trainVersion) ?? text(train.cfBundleShortVersion) ??
    text(train.version) ?? text(train.name)
}

export const parseAppInfo = (value: unknown, appId: string) => {
  const app = (Array.isArray(value) ? value : [record(value).app ?? value])
    .flatMap(parseApps).find(app => app.id === appId)
  if (!app) throw new Error(tr("TestFlight 未返回匹配的 App"))
  return app
}

export const parseBuildInfo = (value: unknown, appId: string, buildId: string) => {
  const details = record(value)
  const app = text(details.appAdamId)
  const candidates = [
    details.build, details.currentBuild, ...(Array.isArray(details.builds) ? details.builds : []), value,
  ]
  if (!app || app === appId) {
    for (const candidate of candidates) {
      const candidateApp = text(record(candidate).appAdamId)
      if (candidateApp && candidateApp !== appId) continue
      const build = parseBuild(candidate)
      if (build?.id === buildId) return build
    }
  }
  throw new Error(tr("TestFlight 未返回匹配的构建"))
}

export const parseDownload = (value: unknown, guid: string, environment: TestFlightEnvironment = defaultTestFlightEnvironment): TestFlightDownload => {
  const data = record(value)
  const descriptor = { ...data, ...record(record(data.packages).full) }
  const { url, sinf, dpInfo, iTunesMetadata } = descriptor
  const totalSize = size(descriptor.packageSizeBytes ?? descriptor.packageSize)
  const direct = environment === "default" || (environment === "mac" && dpInfo === null)
  const decryptInfo = typeof dpInfo === "string" && dpInfo &&
    /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(dpInfo) ? dpInfo : null
  if (typeof url !== "string" || !/^https:\/\//i.test(url) || /[\\\u0000-\u0020\u007f]/.test(url) ||
      typeof sinf !== "string" || !sinf.trim() ||
      (!direct && !decryptInfo) ||
      !totalSize)
    throw new Error(tr("TestFlight 下载响应缺少有效授权描述"))
  const parsedURL = new URL(url)
  if (!parsedURL.hostname || parsedURL.username || parsedURL.password || parsedURL.hash)
    throw new Error(tr("TestFlight 下载地址无效"))
  const metadata = record(iTunesMetadata)
  return {
    url, totalSize, dpInfo: direct ? null : decryptInfo, guid, sinf,
    ...(Object.keys(metadata).length ? { iTunesMetadata: metadata } : {}),
  }
}
