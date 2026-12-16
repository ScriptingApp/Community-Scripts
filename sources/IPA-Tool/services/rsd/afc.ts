import type { AbortSignal } from "scripting"
import { closeRSDResource } from "./session"

export type UploadProgress = { transferred: number; total: number; bytesPerSecond?: number }

const afcService = "com.apple.afc.shim.remote"

export const openAFC = async (session: DeviceServices.RSDSession) => {
  const { connection } = await session.openService({ serviceName: afcService, timeout: 10000 })
  return connection.openAFC({ timeout: 10000 })
}

export const clearStagedIpa = async (
  remotePath: string,
  files?: DeviceServices.AFCClient,
  reopenSession?: DeviceServices.RSDSession,
  onError?: (error: unknown) => void,
) => {
  try {
    if (reopenSession) {
      const previous = files
      files = undefined
      await closeRSDResource(previous, onError)
      files = await openAFC(reopenSession)
    }
    await files?.remove(remotePath)
  } catch (error) {
    onError?.(error)
  }
  return files
}

export const uploadIpa = async (
  files: DeviceServices.AFCClient,
  localPath: string,
  remotePath: string,
  signal: AbortSignal,
  onProgress: (progress: UploadProgress) => void,
  onCancel: () => void,
) => {
  onProgress({ transferred: 0, total: 0 })
  const sample = { time: Date.now(), transferred: 0 }
  let bytesPerSecond: number | undefined
  const upload = files.upload({
    localPath,
    remotePath,
    onProgress: ({ bytesTransferred, totalBytes }) => {
      if (signal.aborted) return
      const time = Date.now()
      const elapsed = time - sample.time
      const bytes = bytesTransferred - sample.transferred
      if (bytes > 0 && elapsed > 0 && (bytesPerSecond === undefined || elapsed >= 1000)) {
        bytesPerSecond = bytes * 1000 / elapsed
        sample.time = time
        sample.transferred = bytesTransferred
      }
      onProgress({ transferred: bytesTransferred, total: totalBytes, bytesPerSecond })
    },
  })
  const cancel = () => {
    onCancel()
    upload.cancel()
  }
  signal.addEventListener("abort", cancel)
  const uploaded = await upload.result.finally(() => signal.removeEventListener("abort", cancel))
  signal.throwIfAborted()
  if (uploaded.bytesTransferred > 0)
    onProgress({ transferred: uploaded.bytesTransferred, total: uploaded.bytesTransferred })
  return uploaded.bytesTransferred
}
