import { open } from "node:fs/promises"
import type { AbortSignal } from "scripting"
import type { TestFlightDownload } from "../../types"
import { tr } from "../../../../localization"

const resumeAlignment = 32 * 1024

/** Trust the local plaintext file; only align to the native tfLegacy resume boundary. */
export const recoverTestFlightOffset = async (path: string, descriptor: Pick<TestFlightDownload, "totalSize">, signal: AbortSignal) => {
  signal.throwIfAborted()
  if (!FileManager.existsSync(path)) return 0
  const { totalSize } = descriptor
  const size = FileManager.statSync(path).size
  if (!Number.isSafeInteger(size) || size < 0 || size > totalSize)
    throw new Error(tr("TestFlight 临时文件长度异常，未续写本地文件"))
  const offset = size === totalSize ? size : size - size % resumeAlignment
  signal.throwIfAborted()
  if (!offset) await FileManager.remove(path)
  else if (offset < size) {
    const file = await open(path, "r+")
    try {
      signal.throwIfAborted()
      await file.truncate(offset)
      if ((await file.stat()).size !== offset) throw new Error(tr("无法截断 TestFlight 临时文件，未续写"))
    } finally {
      await file.close()
    }
  }
  return offset
}
