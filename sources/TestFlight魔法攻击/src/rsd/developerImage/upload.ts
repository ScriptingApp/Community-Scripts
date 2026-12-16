import type { PreparationReport } from "./progress"
import { BufferedReader, writeAll, MAX_CHUNK } from "../core/stream"
import { bounded, closeQuietly } from "../lifecycle"
import { imagePlist, plistString } from "./plist"
import type { ImageMaterials } from "./personalize"

export const mountDeveloperImage = async (tunnel: VPNRSDTunnel, materials: ImageMaterials, stop: () => boolean, report: PreparationReport = () => {}): Promise<void> => {
  const service = await bounded(tunnel.resolveService({ serviceName: "com.apple.mobile.mobile_image_mounter.shim.remote", timeout: 10000 }), stop)
  const raw = await bounded(tunnel.connect({ port: service.port, timeout: 10000 }), stop, closeQuietly)
  let adopted: DeviceServices.Connection | null = null
  let ended = false
  const cancelled = (): boolean => ended || stop()
  const exchange = async (): Promise<void> => {
    const reader = new BufferedReader(raw)
    const send = async (value: DeviceServices.PlistValue): Promise<void> => {
      if (cancelled()) throw new Error("操作已取消")
      const bytes = new TextEncoder().encode(imagePlist(value)), frame = new Uint8Array(4 + bytes.length)
      new DataView(frame.buffer).setUint32(0, bytes.length, false); frame.set(bytes, 4)
      await writeAll(raw, frame)
    }
    const read = async (): Promise<string> => {
      const header = await reader.readExact(4)
      const length = new DataView(header.buffer, header.byteOffset, 4).getUint32(0, false)
      if (length < 1 || length > 1048576) throw new Error("开发者镜像握手响应超限")
      const xml = new TextDecoder().decode(await reader.readExact(length))
      if (!xml.startsWith("<?xml") || plistString(xml, "Error")) throw new Error("开发者镜像握手失败")
      return xml
    }
    await send({ Label: "TestFlight Relay", ProtocolVersion: "2", Request: "RSDCheckin" })
    const checkin = await read(), started = await read()
    if (plistString(checkin, "Request") !== "RSDCheckin" || plistString(started, "Request") !== "StartService" || /<key>EnableServiceSSL<\/key>\s*<true\s*\/>/.test(checkin + started)) throw new Error("开发者镜像服务握手不匹配")
    await send({ Command: "ReceiveBytes", ImageType: "Personalized", ImageSize: materials.image.length, ImageSignature: materials.ticket })
    if (plistString(await read(), "Status") !== "ReceiveBytesAck") throw new Error("设备拒绝接收开发者镜像")
    report({ stage: "upload", completed: 0, total: materials.image.length })
    let lastReport = 0
    for (let offset = 0; offset < materials.image.length; offset += MAX_CHUNK) {
      if (cancelled()) throw new Error("操作已取消")
      await raw.write(materials.image.subarray(offset, offset + MAX_CHUNK))
      if (Date.now() - lastReport >= 100 || offset + MAX_CHUNK >= materials.image.length) {
        lastReport = Date.now()
        report({ stage: "upload", completed: Math.min(offset + MAX_CHUNK, materials.image.length), total: materials.image.length })
      }
    }
    if (cancelled()) throw new Error("操作已取消")
    if (reader.buffered) throw new Error("开发者镜像服务含未消费的响应")
    adopted = DeviceServices.adopt(raw)
    const uploaded = await adopted.readPlist({ timeout: 10000 }) as { Status?: string } | null
    if (uploaded?.Status !== "Complete") throw new Error("开发者镜像上传未完成")
    if (cancelled()) throw new Error("操作已取消")
    report({ stage: "mount" })
    await adopted.writePlist({ Command: "MountImage", ImageType: "Personalized", ImageSignature: materials.ticket, ImageTrustCache: materials.trustcache })
    const result = await adopted.readPlist({ timeout: 15000 }) as { Status?: string; DetailedError?: string } | null
    if (result?.Status !== "Complete") throw new Error(`开发者镜像挂载失败：${result?.DetailedError ?? "设备未确认完成"}`)
  }
  try { await bounded(exchange(), stop) }
  finally { ended = true; await closeQuietly(adopted ?? raw) }
}
