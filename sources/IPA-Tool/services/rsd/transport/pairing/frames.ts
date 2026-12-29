import type { RSDConnection } from "../connection"
import { readExact } from "../stream"

const magic = new TextEncoder().encode("RPPairing")
const decoder = new TextDecoder("utf-8", { fatal: true })

export class PairingFrames {
  private sequence = 0

  constructor(private readonly connection: RSDConnection) {}

  async send(payload: object) {
    const body = new TextEncoder().encode(JSON.stringify({
      message: { plain: { _0: payload } }, originatedBy: "device", sequenceNumber: this.sequence++,
    }))
    if (body.length > 65535) throw new Error("RSD_PAIRING_FRAME")
    await this.connection.write(new Uint8Array(Buffer.concat([
      magic, Uint8Array.of(body.length >>> 8, body.length & 255), body,
    ])))
  }

  async receive() {
    const header = await readExact(this.connection, magic.length + 2)
    if (!magic.every((byte, index) => header[index] === byte)) throw new Error("RSD_PAIRING_FRAME")
    const length = (header[magic.length] << 8) | header[magic.length + 1]
    if (!length) throw new Error("RSD_PAIRING_FRAME")
    const envelope = JSON.parse(decoder.decode(await readExact(this.connection, length)))
    if (envelope?.originatedBy !== "host" || !Number.isSafeInteger(envelope.sequenceNumber) ||
        envelope.sequenceNumber < 0 || !envelope.message?.plain?._0) throw new Error("RSD_PAIRING_FRAME")
    return envelope.message.plain._0
  }
}
