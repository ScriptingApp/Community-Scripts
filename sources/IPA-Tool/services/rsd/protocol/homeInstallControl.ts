import type { AbortSignal } from "scripting"
import { plist } from "../../../utils/plist"

const serviceName = "com.apple.syslog_relay.shim.remote"
const controlMessage = /(?:^|\s)installcoordinationd(?:\{[^}\r\n]*\})?\[\d+\][^:\r\n]*:\s+-\[IXSClientConnection _remote_setIsPaused:forCoordinatorForAppWithIdentity:completion:\]: Setting isPaused to ([YN]) for \[([^/\r\n]+)\/[^\r\n]*\] requested by SpringBoard \(pid \d+\)\s*$/

export const createHomeInstallControl = (bundleId: string) => {
  let paused = false
  let failure: unknown
  let changed = Promise.withResolvers<void>()
  const wake = () => {
    changed.resolve()
    changed = Promise.withResolvers<void>()
  }
  const receive = (line: string) => {
    const match = controlMessage.exec(line)
    if (!match || match[2] !== bundleId || paused === (match[1] === "Y")) return
    paused = match[1] === "Y"
    wake()
  }
  return {
    receive,
    fail: (cause: unknown) => {
      failure ??= cause ?? new Error("IC_HOME_CONTROL_LOST")
      wake()
    },
    waitForResume: async (beforeWrite?: () => Promise<void>) => {
      for (;;) {
        if (failure !== undefined) throw failure
        if (paused) await changed.promise
        else {
          if (beforeWrite) await beforeWrite()
          if (failure !== undefined) throw failure
          if (!paused) return
        }
      }
    },
  }
}

const readExact = async (socket: VPNRSDConnection, size: number) => {
  const buffer = new Uint8Array(size)
  for (let offset = 0; offset < size;) {
    const bytes = await socket.read(Math.min(size - offset, 16384))
    if (!bytes?.length) throw new Error("IC_HOME_CONTROL_LOST")
    buffer.set(bytes, offset)
    offset += bytes.length
  }
  return buffer
}

const readReply = async (socket: VPNRSDConnection) => {
  const size = new DataView((await readExact(socket, 4)).buffer).getUint32(0)
  if (size < 1 || size > 65536) throw new Error("IC_HOME_CONTROL_HANDSHAKE")
  return plist.parse(await readExact(socket, size)) as Record<string, unknown> | null
}

export const openHomeInstallControl = async (tunnel: VPNRSDTunnel, bundleId: string, signal: AbortSignal) => {
  const socket = await tunnel.connect({ serviceName, timeout: 5000 })
  const control = createHomeInstallControl(bundleId)
  let closing: Promise<void> | undefined
  const close = () => {
    if (closing) return closing
    control.fail(new Error("IC_HOME_CONTROL_LOST"))
    signal.removeEventListener("abort", abort)
    return closing = socket.close().catch(() => {})
  }
  const abort = () => { void close() }
  signal.addEventListener("abort", abort)
  const timer = setTimeout(abort, 5000)
  try {
    signal.throwIfAborted()
    const request = plist.build({ Label: "IPA-Tool", ProtocolVersion: "2", Request: "RSDCheckin" })
    const bytes = typeof request === "string" ? new TextEncoder().encode(request) : request
    const frame = new Uint8Array(bytes.length + 4)
    new DataView(frame.buffer).setUint32(0, bytes.length)
    frame.set(bytes, 4)
    await socket.write(frame)
    const checkin = await readReply(socket)
    const start = await readReply(socket)
    if (checkin?.Request !== "RSDCheckin" || checkin.Error || start?.Request !== "StartService" || start.Error)
      throw new Error("IC_HOME_CONTROL_HANDSHAKE")
    void (async () => {
      const decoder = new TextDecoder()
      let tail = ""
      for (;;) {
        const chunk = await socket.read()
        if (!chunk?.length) throw new Error("IC_HOME_CONTROL_LOST")
        const lines = (tail + decoder.decode(chunk)).split("\0")
        tail = lines.pop()?.slice(-4096) ?? ""
        for (const line of lines) control.receive(line)
      }
    })().catch(error => { control.fail(error); void close() })
    return { waitForResume: control.waitForResume, close }
  } catch (error) {
    await close()
    throw error
  } finally {
    clearTimeout(timer)
  }
}
