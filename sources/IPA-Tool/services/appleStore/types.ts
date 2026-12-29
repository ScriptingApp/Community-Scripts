import type { PlistValue } from "../../utils/plist"

export type OwnedAppRecord = {
  id: string
  bundleID: string
  name: string
  version: string
  purchaseDate?: Date
}

export type AppleAppInfoSong = {
  songId: string | number
  URL: string
  "artwork-urls": {
    default: {
      url: string
    }
  }
  sinfs: Array<{
    sinf: PlistValue
  }>
  "asset-info": {
    "file-size": number
  }
  metadata: AppleAppMetadata
}

export type AppleAppMetadata = {
  bundleDisplayName: string
  softwareVersionBundleId: string
  bundleShortVersionString: string
  bundleVersion: string
  softwareVersionExternalIdentifier: string | number
  softwareVersionExternalIdentifiers?: Array<string | number>
  "software-platform"?: string
  rating: {
    label: string
  }
  [key: string]: PlistValue | undefined
}

export type AppleAppInfoResponse = {
  metrics?: {
    currency?: string
  }
  failureType?: string
  customerMessage?: string
  songList?: AppleAppInfoSong[]
  [key: string]: PlistValue | undefined
}

export type AppleAppInfoResponseWithData = AppleAppInfoResponse & {
  metrics: { currency: string }
  songList: NonNullable<AppleAppInfoResponse["songList"]>
}

export type ApplePurchaseResponse = {
  failureType?: string
  customerMessage?: string
  jingleDocType?: string
  status?: number
}

export type ThirdPartyVersionItem = {
  external_identifier: string | number
  bundle_version: string | number
}

export type BilinVersionResponse = {
  data: ThirdPartyVersionItem[]
}

export type TestFlightBuildTarget = { appId: string; buildId: string }

export type TestFlightApp = {
  id: string
  name: string
  bundleId: string
  /** TestFlight beta description from the selected platform's build metadata. */
  description?: string
  providerName?: string
  icon?: string
  platform: string
  /** Server-provided platforms[].lastUpdated ISO timestamp; absent if unavailable/invalid. */
  updatedAt?: string
  latest?: TestFlightBuild
  unavailableLatest?: TestFlightBuild
  buildExpiration?: string
  buildExpired?: boolean
}

export type TestFlightBuild = {
  id: string
  version: string
  number: string
  size: number
  available: boolean
  deviceIncompatible?: true
  availabilityPending?: true
  notes?: string
  expiration?: string
}

export type TestFlightDownload = {
  url: string
  totalSize: number
  dpInfo: string | null
  guid: string
  sinf: string
  iTunesMetadata?: Record<string, unknown>
}
