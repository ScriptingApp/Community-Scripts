export { preparePackageInstallation, type LocalInstallPackage, type PackageInstallation, type RSDInstallCleanupError,
  type RSDInstallProgress } from "./api/packageInstall"
export {
  exportRsdPairing, getRsdPairingState, importRsdPairing, isRsdPaired, onRsdConnectionChanged, onRsdPairingChanged,
  pairingFileLimit, pairRsdDevice, removeRsdPairing, type PairingKind, type PairingProgress, type PairingStage,
} from "./api/pairing"
/** 脚本退出时关闭 RSD，等待正在清理的配对操作释放资源。 */
export { closeRsd } from "./session/device"
/** 查询当前运行环境是否具备使用 RSD 的基础能力，不发起设备连接。 */
export { isRsdSupported } from "./session/device"
/** 关闭 RSD 会话，在互斥保护下执行调用方提供的应用重置。 */
export { resetRsd } from "./session/device"
export { readInstalledApps, type InstalledAppRecord } from "./api/installedApps"
export { isRsdStreamAvailable, onRsdStreamAvailabilityChange, prepareRsdStreamInstall,
  type StreamInstallAsset, type StreamInstallEvent, type StreamInstallResult } from "./api/streamInstall"
