import type { PreparationReport } from "./developerImage/progress"
import { bounded, closeQuietly } from "./lifecycle"
import { personalizeImage } from "./developerImage/personalize"
import { imageQuery } from "./developerImage/query"
import { mountDeveloperImage } from "./developerImage/upload"
import { UnsupportedImageDevice } from "./developerImage/identifiers"
import { ensureCryptexImage } from "./developerImage/cryptex"
import { CRYPTEX_SERVICE } from "./developerImage/cryptexRemote"

const APP_SERVICE = "com.apple.coredevice.appservice"
// Pair-Verify 只证明信任，不代表开发者镜像已就绪；缺少服务不更换配对身份。
export const ensureAppService = async (tunnel: VPNRSDTunnel, log: (message: string) => void, stop: () => boolean, report: PreparationReport = () => {}): Promise<VPNRSDService> => {
  const check = (): void => { if (stop()) throw new Error("操作已取消") }
  check()
  const list = (): Promise<VPNRSDService[]> => bounded(tunnel.listServices({ refresh: true, timeout: 10000 }), stop)
  const initial = await list()
  const existing = initial.find(service => service.name === APP_SERVICE)
  if (existing) return existing
  log(`发现 ${initial.length} 项设备服务，正在初始化开发者服务`)
  const session = await bounded(DeviceServices.openRSDSession(tunnel), stop, closeQuietly)
  try {
    const mode = await imageQuery(session, { Command: "QueryDeveloperModeStatus" }, stop)
    if (mode.DeveloperModeStatus !== true) throw new Error("请先在系统设置中开启开发者模式并完成重启确认")
    check()
    try {
      const materials = await personalizeImage(tunnel, session, stop, log, report)
      try {
        check()
        log("上传并挂载开发者镜像")
        await mountDeveloperImage(tunnel, materials, stop, report)
      } finally { materials.ticket.fill(0) }
    } catch (error) {
      check()
      // 仅硬件不匹配分流；签名拒绝、下载/上传失败不掩盖为另一种协议。
      if (!(error instanceof UnsupportedImageDevice)) throw error
      const major = Number(Device.systemVersion.split(".")[0])
      if (!Number.isInteger(major) || major < 27 || !initial.some(service => service.name === CRYPTEX_SERVICE)) throw error
      log("传统镜像不支持当前设备，切换 Cryptex 兼容路径")
      await ensureCryptexImage(tunnel, session, log, stop, report)
    }
  } finally { await closeQuietly(session) }
  report({ stage: "services" })
  for (let attempt = 0; attempt < 10; attempt++) {
    check()
    const services = await list()
    const service = services.find(value => value.name === APP_SERVICE)
    if (service) { log(`开发者服务已就绪，共 ${services.length} 项服务`); return service }
    if (attempt < 9) await bounded(new Promise<void>(resolve => setTimeout(resolve, 500)), stop)
  }
  throw new Error("镜像已挂载，但启动服务尚未发布；请稍后重试，无需重新配对")
}
