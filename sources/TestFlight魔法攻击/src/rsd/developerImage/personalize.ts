import type { PreparationReport } from "./progress"
import { fetch, AbortController } from "scripting"
import { fromBase64, fromHex } from "../core/bytes"
import { bounded } from "../lifecycle"
import { imageBuild, imageDigests, readImageAssets, supportsImage } from "./asset"
import { imagePlist } from "./plist"
import { dictionary, imageQuery, type Dictionary } from "./query"
import { smallIdentifier, unsignedIdentifier, UnsupportedImageDevice } from "./identifiers"

export type ImageMaterials = { ticket: Uint8Array; image: Uint8Array; trustcache: Uint8Array }
export const personalizeImage = async (_tunnel: VPNRSDTunnel, session: DeviceServices.RSDSession, stop: () => boolean, log: (message: string) => void = () => {}, report: PreparationReport = () => {}): Promise<ImageMaterials> => {
  const ids = dictionary((await imageQuery(session, { Command: "QueryPersonalizationIdentifiers" }, stop)).PersonalizationIdentifiers)
  const board = smallIdentifier(ids.BoardId, "镜像板号"), chip = smallIdentifier(ids.ChipID, "镜像芯片号"), ecid = unsignedIdentifier(ids.UniqueChipID, "镜像个性化标识")
  if (!supportsImage(board, chip)) throw new UnsupportedImageDevice()
  log(`校验开发者镜像 ${imageBuild}`)
  const assets = await readImageAssets(stop, report)
  if (stop()) throw new Error("操作已取消")
  const nonce = (await imageQuery(session, { Command: "QueryNonce", PersonalizedImageType: "DeveloperDiskImage" }, stop)).PersonalizationNonce
  if (!(nonce instanceof Uint8Array) || !nonce.length || nonce.length > 128) throw new Error("设备未返回有效的镜像签名随机数")
  const controller = new AbortController()
  try {
    const request: Dictionary = {
      "@HostPlatformInfo": "mac", "@VersionInfo": "libauthinstall-1104.0.9", "@UUID": crypto.randomUUID().toUpperCase(),
      "@ApImg4Ticket": true, "@BBTicket": true, ApBoardID: board, ApChipID: chip, ApECID: ecid, ApNonce: nonce,
      ApProductionMode: true, ApSecurityDomain: 1, ApSecurityMode: true, SepNonce: new Uint8Array(20), UID_MODE: false,
      LoadableTrustCache: { Digest: fromHex(imageDigests.LoadableTrustCache), Trusted: true, EPRO: true, ESEC: true },
      PersonalizedDMG: { Digest: fromHex(imageDigests.PersonalizedDMG), Name: "DeveloperDiskImage", Trusted: true, EPRO: true, ESEC: true },
    }
    for (const [key, value] of Object.entries(ids)) if (key.startsWith("Ap,")) request[key] = value
    report({ stage: "sign" })
    log("向 Apple 请求开发者镜像签名")
    const response = await bounded(fetch("https://gs.apple.com/TSS/controller?action=2", {
      method: "POST", timeout: 20, signal: controller.signal, handleRedirect: async () => null,
      headers: { "Content-Type": 'text/xml; charset="utf-8"', "User-Agent": "InetURL/1.0", "Cache-Control": "no-cache" },
      body: imagePlist(request),
    }), stop)
    const text = await bounded(response.text(), stop)
    const message = text.match(/MESSAGE=([^&]*)/)?.[1] ?? "未知签名响应"
    const encoded = text.match(/<key>ApImg4Ticket<\/key>\s*<data>([\s\S]*?)<\/data>/)?.[1]
    if (!response.ok || message !== "SUCCESS" || !encoded) throw new Error(`开发者镜像签名失败（HTTP ${response.status}）：${message.slice(0, 160)}`)
    const ticket = fromBase64(encoded.replace(/\s/g, ""))
    if (!ticket.length || ticket.length > 65536) throw new Error("Apple 返回的镜像签名长度无效")
    return { ...assets, ticket }
  } finally { controller.abort(); nonce.fill(0) }
}
