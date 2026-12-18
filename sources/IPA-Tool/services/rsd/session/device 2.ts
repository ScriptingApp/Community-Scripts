import { createRsdConnection } from "./connection"
import { createHomeInstallRelay } from "./homeInstallRelay"
import { afcService } from "../protocol/afc/upload"
import { discoverServices } from "../protocol/serviceDiscovery"
import { installationProxyService } from "../protocol/installationProxy"
import { homeInstallService } from "../protocol/streaming/homeInstallControl"
import { installCoordinationService } from "../protocol/streaming/installCoordination"

const services = [afcService, homeInstallService, installationProxyService, installCoordinationService]

export { pairLocalDevice, type PairingProgress, type PairingStage } from "../transport/pairing/host"

export const {
  closeRsd, getRsdPairingRevision, hasRsdServices, invalidatePairing, isRsdSupported, onRsdPairingChanged, onRsdServicesChanged,
  openRSDService, openRsdOperation, reconfigurePairing, requireRsdServices, reserveRsdInstall, resetRsd, validatePairing,
} = createRsdConnection((channel, signal) => discoverServices(channel, signal, services), () => ({
  documents: FileManager.documentsDirectory, temporary: FileManager.temporaryDirectory,
}))

export const subscribeHomeInstallControl = createHomeInstallRelay(signal =>
  openRSDService(homeInstallService, signal, { timeout: 5_000, reuseOnly: true }))
