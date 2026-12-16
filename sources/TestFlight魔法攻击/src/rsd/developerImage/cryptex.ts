import { fetch, AbortController } from "scripting"
import { fromBase64, fromHex } from "../core/bytes"
import { XpcUInt64 } from "../core/xpc"
import { bounded } from "../lifecycle"
import { imageBuild } from "./asset"
import { cryptexFiles, cryptexIdentity as identity, readCryptexAssets } from "./cryptexAssets"
import { cryptexDictionary, cryptexInstall, cryptexRequest } from "./cryptexRemote"
import { unsignedIdentifier } from "./identifiers"
import { imagePlist } from "./plist"
import { imageQuery, type Dictionary } from "./query"
import type { PreparationReport } from "./progress"

const DDI_IDENTIFIER = "com.apple.MobileAsset.DDI"
const installed = async (tunnel: VPNRSDTunnel, stop: () => boolean): Promise<boolean> => {
  const result = await cryptexRequest(tunnel, "copy-installed", {}, stop)
  const entries = result == null ? [] : cryptexDictionary(result)["remote-cryptex-array"] ?? []
  if (!Array.isArray(entries)) throw new Error("Cryptex 已安装列表格式无效")
  return entries.some(entry => cryptexDictionary(entry)["remote-cryptex-identifier"] === DDI_IDENTIFIER)
}

const personalize = async (tunnel: VPNRSDTunnel, stop: () => boolean, log: (text: string) => void, report: PreparationReport): Promise<Uint8Array> => {
  const identifiers = cryptexDictionary(await cryptexRequest(tunnel, "read-personalization-id", {}, stop))
  const chip = unsignedIdentifier(identifiers.img4_chip_chip, "Cryptex 芯片号"), ecid = unsignedIdentifier(identifiers.img4_chip_ecid, "Cryptex 个性化标识")
  const production = identifiers.img4_chip_cpro
  if (typeof production !== "boolean" && production !== 0 && production !== 1 && production !== 0n && production !== 1n) throw new Error("设备未返回有效的 Cryptex 生产模式")
  const result = cryptexDictionary(await cryptexRequest(tunnel, "get-nonce", { "nonce-domain-handle": new XpcUInt64(BigInt(identity.nonceDomain)) }, stop))
  const blob = result.nonce
  if (!(blob instanceof Uint8Array) || blob.length < 7 || blob.length > 256) throw new Error("Cryptex 签名随机数格式无效")
  const length = new DataView(blob.buffer, blob.byteOffset + blob.length - 4, 4).getUint32(0, true)
  if (length < 1 || length > blob.length - 6) { blob.fill(0); throw new Error("Cryptex 签名随机数长度无效") }
  const nonce = blob.slice(2, 2 + length), udid = new Uint8Array(16), controller = new AbortController()
  try {
    const view = new DataView(udid.buffer)
    view.setBigUint64(0, chip, false); view.setBigUint64(8, ecid, false)
    const request: Dictionary = {
      "@HostPlatformInfo": "mac", "@VersionInfo": "libauthinstall-1104.0.9", "@UUID": crypto.randomUUID().toUpperCase(),
      "@Cryptex1,Ticket": true,
      "Cryptex1,ChipID": identity.chip, "Cryptex1,Type": identity.type, "Cryptex1,SubType": identity.subType,
      "Cryptex1,ProductClass": identity.productClass, "Cryptex1,UseProductClass": identity.useProductClass,
      "Cryptex1,NonceDomain": identity.nonceDomain, "Cryptex1,Version": identity.version,
      "Cryptex1,PreauthorizationVersion": identity.preauthorizationVersion,
      "Cryptex1,Nonce": nonce, "Cryptex1,UDID": udid, "Cryptex1,ProductionMode": production === true || production === 1 || production === 1n,
      "Cryptex1,UniqueTagList": new Uint8Array(0),
    }
    // GenericDmg 在清单中不要求个性化，签名只提交其余三份资源摘要。
    for (const file of cryptexFiles) if (file.personalize) request[file.key] = { Digest: fromHex(file.digest) }
    if (stop()) throw new Error("操作已取消")
    log("向 Apple 请求 Cryptex 开发者镜像签名")
    report({ stage: "sign" })
    const response = await bounded(fetch("https://gs.apple.com/TSS/controller?action=2", {
      method: "POST", timeout: 20, signal: controller.signal, handleRedirect: async () => null,
      headers: { "Content-Type": 'text/xml; charset="utf-8"', "User-Agent": "InetURL/1.0", "Cache-Control": "no-cache" },
      body: imagePlist(request),
    }), stop)
    const text = await bounded(response.text(), stop)
    const message = text.match(/MESSAGE=([^&]*)/)?.[1] ?? "未知签名响应"
    const encoded = text.match(/<key>Cryptex1,Ticket<\/key>\s*<data>([\s\S]*?)<\/data>/)?.[1] ?? text.match(/<key>ApImg4Ticket<\/key>\s*<data>([\s\S]*?)<\/data>/)?.[1]
    if (!response.ok || message !== "SUCCESS" || !encoded) throw new Error(`Cryptex 镜像签名失败（HTTP ${response.status}）：${message.slice(0, 160)}`)
    const ticket = fromBase64(encoded.replace(/\s/g, ""))
    if (!ticket.length || ticket.length > 65536) { ticket.fill(0); throw new Error("Apple 返回的 Cryptex 签名长度无效") }
    return ticket
  } finally { controller.abort(); blob.fill(0); nonce.fill(0); udid.fill(0) }
}

export const ensureCryptexImage = async (tunnel: VPNRSDTunnel, session: DeviceServices.RSDSession, log: (text: string) => void, stop: () => boolean, report: PreparationReport): Promise<void> => {
  if (await installed(tunnel, stop)) { log("Cryptex 开发者镜像已安装，刷新启动服务"); return }
  const previous = await imageQuery(session, { Command: "LookupImage", ImageType: "Personalized" }, stop)
  const signatures = previous.ImageSignature
  if (previous.ImagePresent === true || (Array.isArray(signatures) || signatures instanceof Uint8Array) && signatures.length > 0) throw new Error("传统开发者镜像已挂载但启动服务缺失，请先检查设备镜像状态")
  log(`校验 Cryptex 开发者镜像 ${imageBuild}`)
  const assets = await readCryptexAssets(stop, report)
  const ticket = await personalize(tunnel, stop, log, report)
  try {
    if (stop()) throw new Error("操作已取消")
    log("上传并安装 Cryptex 开发者镜像")
    const u64 = (value: number): XpcUInt64 => new XpcUInt64(BigInt(value))
    await cryptexInstall(tunnel, {
      auth: u64(0), "client-version": u64(3), "image-type-index": 10,
      "nonce-persistence": u64(1), persistence: u64(2),
      "cryptex1-properties": {
        "Cryptex1,UseProductClass": identity.useProductClass, MountedCryptex: false,
        "Cryptex1,SubType": u64(identity.subType), "Cryptex1,NonceDomain": u64(identity.nonceDomain),
        "Cryptex1,Version": identity.version, "Cryptex1,PreauthVersion": identity.preauthorizationVersion,
      },
    }, [
      { name: "image", bytes: assets.image }, { name: "trustcache", bytes: assets.trustcache },
      { name: "im4m", bytes: ticket }, { name: "info", bytes: assets.info }, { name: "volumehash", bytes: assets.volumehash },
    ], stop, report)
    if (!await installed(tunnel, stop)) throw new Error("Cryptex 安装已响应，但设备未确认开发者镜像已安装")
    log("Cryptex 开发者镜像安装已确认")
  } finally { ticket.fill(0) }
}
