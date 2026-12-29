import type { AbortSignal } from "scripting"
import type { RSDConnection } from "../../transport/connection"
import { RemoteXpc } from "../wire/remoteXpc"
import { XpcFileTransfer } from "../wire/xpcCodec"


const installTimeout = 120_000
const interactiveInstallImportance = 1
const errorDecoder = new TextDecoder("utf-8")

const isHomeScreenCancellation = (errorData: unknown) => {
  if (!(errorData instanceof Uint8Array) || errorData.length > 64 * 1024) return false
  const archive = errorDecoder.decode(errorData)
  return archive.startsWith("bplist00") && archive.includes("NSKeyedArchiver") &&
    archive.includes("com.apple.frontboard.app-library") &&
    archive.includes("SpringBoard requested cancellation via FBSApplicationPlaceholder")
}

export type StreamInstallAsset = {
  bundleId: string
  buildNumber: string
  localizedName: string
  wrapper: string
  metadata: Record<string, unknown>
  sinf: Data
  expandedBytes: number
  wireBytes: number
}

export type StreamInstallEvent =
  | { phase: "transfer"; bytes: number; total: number }
  | { phase: "commit" }
  | { phase: "install"; percent?: number }

type StreamInstallTerminal =
  | { kind: "succeeded" }
  | { kind: "cancelled" }
  | { kind: "rejected"; code?: string }

export type StreamInstallResult = StreamInstallTerminal
  | { kind: "interrupted"; cause: unknown }
  | { kind: "unknown"; cause: unknown }

export const installStream = async (
  socket: RSDConnection, asset: StreamInstallAsset, source: AsyncIterable<Uint8Array>, signal: AbortSignal,
  onEvent: (event: StreamInstallEvent) => void, beforeWrite?: () => Promise<void>, isPaused?: () => boolean,
): Promise<StreamInstallResult> => {
  let session: RemoteXpc | undefined
  let terminal: StreamInstallTerminal | undefined
  let reachedCommit = false
  let prematureSuccess = false
  let iterator: AsyncIterator<Uint8Array> | undefined
  try {
    if (![asset.expandedBytes, asset.wireBytes].every(size => Number.isSafeInteger(size) && size > 0))
      throw new Error("IC_INVALID_ASSET_SIZE")
    const sinf = asset.sinf.toUint8Array()
    if (!sinf?.length) throw new Error("IC_INVALID_SINF")
    session = await RemoteXpc.open(socket, signal, message => {
      if (terminal || prematureSuccess) return
      const kind = Number(message.InstallMessageType)
      if (kind === 3 && !reachedCommit) {
        prematureSuccess = true
        void session?.close().catch(() => {})
        return
      }
      if (kind === 3) terminal = { kind: "succeeded" }
      if (kind === 4) {
        const code = typeof message.Error === "string" ? message.Error : undefined
        terminal = isHomeScreenCancellation(message.ErrorData) ? { kind: "cancelled" } : { kind: "rejected", code }
        void session?.close().catch(() => {})
      }
      if (kind === 2) {
        const percent = Number(message.OverallProgress)
        onEvent({ phase: "install", percent: Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : undefined })
      }
    })
    if (prematureSuccess) throw new Error("IC_PREMATURE_SUCCESS")
    await session.request({
      RequestVersion: 1,
      ProtocolVersion: 1,
      RequestType: 1,
      AssetSize: asset.expandedBytes,
      AssetStreamFD: new XpcFileTransfer(1, asset.wireBytes),
      RemoteInstallOptions: {
        Importance: interactiveInstallImportance,
        BundleID: asset.bundleId,
        BundleVersion: asset.buildNumber,
        LocalizedName: asset.localizedName,
        TargetLastPathComponent: asset.wrapper,
        StoreMetadata: asset.metadata,
        SINFData: sinf,
      },
    })
    await session.openFile()
    const connection = session
    const input = source[Symbol.asyncIterator]()
    iterator = input
    let sent = 0
    let delivered = 0
    let lastBatch: Uint8Array | undefined
    const commit = () => {
      onEvent({ phase: "commit" })
      reachedCommit = true
    }
    const write = async (bytes: Uint8Array, final = false) => {
      const start = sent
      await connection.writeFile(bytes, {
        confirm: !sent && !final, beforeWrite, isPaused, commit: final ? commit : undefined,
        onDelivered: bytes => {
          const end = start + bytes
          if (end <= delivered) return
          delivered = end
          onEvent({ phase: "transfer", bytes: delivered, total: asset.wireBytes })
        },
      })
      sent += bytes.length
    }
    while (!terminal) {
      const next = await session.readWhileOpen(() => input.next())
      if (next.done) break
      const bytes = next.value
      if (!bytes.length) continue
      const end = sent + bytes.length
      if (lastBatch || end > asset.wireBytes) throw new Error("IC_ASSET_LENGTH_MISMATCH")
      if (end === asset.wireBytes) {
        lastBatch = bytes
        continue
      }
      await write(bytes)
    }
    if (terminal) return terminal
    if (!lastBatch) throw new Error("IC_ASSET_LENGTH_MISMATCH")
    await write(lastBatch, true)
    await session.finishFile()
    const deadline = Date.now() + installTimeout
    while (!terminal) {
      const remaining = deadline - Date.now()
      if (remaining <= 0) throw new Error("IC_INSTALL_TIMEOUT")
      await session.changed(remaining)
    }
    return terminal
  } catch (cause) {
    if (prematureSuccess) return { kind: "interrupted", cause: new Error("IC_PREMATURE_SUCCESS") }
    if (terminal && (terminal.kind !== "succeeded" || reachedCommit)) return terminal
    return reachedCommit ? { kind: "unknown", cause } : { kind: "interrupted", cause }
  } finally {
    if (iterator?.return) void iterator.return().catch(() => {})
    await (session ? session.close() : socket.close()).catch(() => {})
  }
}
