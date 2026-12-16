import { Path, type AbortSignal } from "scripting"
import { clearStagedIpa, openAFC, uploadIpa, type UploadProgress } from "./afc"
import { installStagedPackage, type DeviceInstallProgress, type DeviceInstallResult } from "./protocol/installationProxy"
import { attachRSDTunnel } from "./loopback"
import { closeRSDResource, withRSDSession } from "./session"

const stagingDirectory = "PublicStaging"

export type RSDInstallProgress = ({ phase: "upload" } & UploadProgress) | ({ phase: "install" } & DeviceInstallProgress)
export type RSDInstallCleanupError = { resource: "tunnel" | "session" | "afc" | "staging"; error: unknown; path?: string }
type PackageInstallResult =
  | Exclude<DeviceInstallResult, { kind: "unknown" }>
  | { kind: "unknown"; cause: unknown; stagingPath: string }
  | { kind: "emptyUpload" }

export type PackageInstallation = {
  run: (onProgress: (progress: RSDInstallProgress) => void) => Promise<PackageInstallResult>
  close: () => Promise<void>
}

const installIpa = async (
  session: DeviceServices.RSDSession,
  localPath: string,
  signal: AbortSignal,
  onProgress: (progress: RSDInstallProgress) => void,
  onCleanupError?: (failure: RSDInstallCleanupError) => void,
): Promise<PackageInstallResult> => {
  const remotePath = `${stagingDirectory}/${Path.basename(localPath)}`
  let files: DeviceServices.AFCClient | undefined
  let uploadStarted = false
  let uploadCancelled = false
  let retainStaging = false
  try {
    files = await openAFC(session)
    signal.throwIfAborted()
    const root = await files.readDirectory("/")
    signal.throwIfAborted()
    if (!root.includes(stagingDirectory)) await files.makeDirectory(stagingDirectory)
    signal.throwIfAborted()
    uploadStarted = true
    const uploaded = await uploadIpa(files, localPath, remotePath, signal,
      progress => onProgress({ phase: "upload", ...progress }), () => { uploadCancelled = true })
    if (!(uploaded > 0)) return { kind: "emptyUpload" }

    const result = await installStagedPackage(session, remotePath, signal,
      progress => onProgress({ phase: "install", ...progress }))
    if (result.kind !== "unknown") return result
    retainStaging = true
    return { ...result, stagingPath: remotePath }
  } finally {
    if (uploadStarted && !retainStaging) {
      files = await clearStagedIpa(remotePath, files, uploadCancelled ? session : undefined,
        error => onCleanupError?.({ resource: "staging", path: remotePath, error }))
    }
    await closeRSDResource(files, error => onCleanupError?.({ resource: "afc", error }))
  }
}

export const preparePackageInstallation = async (
  localPath: string,
  signal: AbortSignal,
  onCleanupError?: (failure: RSDInstallCleanupError) => void,
): Promise<PackageInstallation | undefined> => {
  signal.throwIfAborted()
  const tunnel = await attachRSDTunnel(signal)
  if (!tunnel) return
  let pending: Promise<PackageInstallResult> | undefined
  let closing: Promise<void> | undefined
  const release = () => closeRSDResource(tunnel, error => onCleanupError?.({ resource: "tunnel", error }))
  return {
    run(onProgress) {
      if (pending) return pending
      if (closing) return Promise.reject(new Error("RSD_OPERATION_CLOSED"))
      pending = withRSDSession(tunnel, signal, session => installIpa(session, localPath, signal, onProgress, onCleanupError),
        error => onCleanupError?.({ resource: "session", error }))
      return pending
    },
    close: () => closing ??= pending ? pending.then(release, release) : release(),
  }
}
