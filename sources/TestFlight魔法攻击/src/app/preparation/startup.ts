import { readImageAssets } from "../../rsd/developerImage/asset"
import type { PreparationReport } from "../../rsd/developerImage/progress"

// 启动只负责公共镜像的存在与完整性；设备签名、上传和挂载仍由配对/启动操作负责。
export const prepareStartup = async (stop: () => boolean, report: PreparationReport): Promise<void> => {
  await readImageAssets(stop, report)
}
