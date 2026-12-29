import type { AbortSignal } from "scripting"
import { build } from "../../../../utils/plist/plist-complete.js"
import { parseBinary, parseXML, type PlistValue } from "../../../../utils/plist/plist-parser"
import type { RSDConnection } from "../../transport/connection"
import { bounded, readExact } from "../../transport/stream"

const encoder = new TextEncoder()
const decoder = new TextDecoder()
export const isPlistDictionary = (value: PlistValue): value is Record<string, PlistValue> =>
  !!value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date) && !(value instanceof Uint8Array)

export const checkIn = async (connection: RSDConnection, signal?: AbortSignal, timeout = 10_000, maxFrame = 65536) => {
  const writePlist = (message: unknown, duration: number, abort?: AbortSignal) => {
    const body = encoder.encode(build(message) as string)
    const frame = new Uint8Array(4 + body.length)
    new DataView(frame.buffer).setUint32(0, body.length)
    frame.set(body, 4)
    abort?.throwIfAborted()
    return bounded(connection.write(frame), duration, abort)
  }
  const readPlist = (duration: number, abort?: AbortSignal) => {
    abort?.throwIfAborted()
    return bounded((async () => {
      const size = new DataView((await readExact(connection, 4)).buffer).getUint32(0)
      if (size < 1 || size > maxFrame) throw new Error("RSD_PLIST_FRAME_SIZE")
      const body = await readExact(connection, size)
      return decoder.decode(body.subarray(0, 8)) === "bplist00" ? parseBinary(body)
        : parseXML(decoder.decode(body), encoded => new Uint8Array(Buffer.from(encoded.replace(/\s/g, ""), "base64")))
    })(), duration, abort)
  }

  try {
    await writePlist({ Label: "IPA-Tool", ProtocolVersion: "2", Request: "RSDCheckin" }, timeout, signal)
    for (const request of ["RSDCheckin", "StartService"]) {
      const reply = await readPlist(timeout, signal)
      if (!isPlistDictionary(reply) || reply.Request !== request || reply.Error) throw new Error("RSD_SERVICE_CHECKIN_FAILED")
    }
    return { writePlist, readPlist }
  } catch (error) {
    await connection.close()
    throw error
  }
}
