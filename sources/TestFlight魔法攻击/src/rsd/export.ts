import { loadPairing, type PairingRecord } from "./core/pairing"
import { toBase64 } from "./core/bytes"

const escapeXML = (value: string): string => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

export const confirmPairingExport = (): Promise<boolean> => Dialog.confirm({
  title: "导出配对内容？",
  message: "文件包含配对私钥，可用于连接此设备。请仅保存到可信位置。",
  confirmLabel: "导出",
  cancelLabel: "取消"
})

export const exportPairing = async (shouldStop: () => boolean = (): boolean => false): Promise<void> => {
  if (shouldStop()) return
  const record: PairingRecord | null = loadPairing()
  if (!record) throw new Error("尚未保存配对记录")
  const path: string = `${FileManager.temporaryDirectory}/testflight-pairing-${UUID.string()}.plist`
  try {
    const contents: string = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>identifier</key><string>${escapeXML(record.identifier)}</string>
<key>public_key</key><data>${toBase64(record.publicKey)}</data>
<key>private_key</key><data>${toBase64(record.privateKey)}</data>
<key>alt_irk</key><data>${toBase64(record.altIrk)}</data>
</dict></plist>`
    await FileManager.writeAsString(path, contents)
    if (shouldStop()) return
    await ShareSheet.present([path])
  } finally {
    record.privateKey.fill(0)
    await FileManager.remove(path).catch((): void => {})
  }
}
