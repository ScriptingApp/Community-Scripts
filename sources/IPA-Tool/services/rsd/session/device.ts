import type { AbortSignal } from "scripting"
import { openAfcRoute } from "./afcRoute"
import { createRsdConnection } from "./connection"
import { createHomeInstallRelay } from "./homeInstallRelay"
import { AfcUpload } from "../protocol/afc/upload"
import { discoverServices } from "../protocol/serviceDiscovery"
import { homeInstallService, installationProxyService, rsdServicesForPath, type AfcService, type RsdService } from "../routes"
import type { RSDConnection } from "../transport/connection"
import type { ConnectionPath } from "../transport/paths/types"

export { pairLocalDevice, type PairingProgress, type PairingStage } from "../transport/pairing/host"

const readServices = (channel: RSDConnection, signal: AbortSignal, path: ConnectionPath["kind"]) =>
  discoverServices(channel, signal, rsdServicesForPath(path))
const connection = createRsdConnection<Exclude<RsdService, AfcService>>(readServices, () => ({
  documents: FileManager.documentsDirectory, temporary: FileManager.temporaryDirectory,
}))

export const {
  closeRsd, getRsdConnectionKind, getRsdPairingRevision, hasRsdServices, invalidatePairing, isRsdSupported, onRsdPairingChanged, onRsdServicesChanged,
  openRSDService, reconfigurePairing, requireRsdServices, reserveRsdInstall, resetRsd, validatePairing,
} = connection

export const openAfcUpload = async (
  localPath: string, signal: AbortSignal, onAfcOpening?: () => void,
) => {
  const active = await requireRsdServices([installationProxyService], signal)
  onAfcOpening?.()
  const { channel, prepareWriters } = await openAfcRoute(active, localPath, signal, readServices)
  return { upload: new AfcUpload(channel), prepareWriters }
}

export const subscribeHomeInstallControl = createHomeInstallRelay(signal =>
  openRSDService(homeInstallService, signal, { timeout: 5_000, reuseOnly: true }))
