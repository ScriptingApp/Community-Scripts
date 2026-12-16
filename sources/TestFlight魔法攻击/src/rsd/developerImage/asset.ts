import { readVerifiedImageFiles } from "./cache"
import type { PreparationReport } from "./progress"

// doronz88/DeveloperDiskImage e2aaeac89ca8fa56c2fa1f144d182994e07a525b,
// PersonalizedImages/Xcode_iOS_DDI_Personalized, BuildManifest build 27A5228h.
// arm64e 共用同一镜像；支持的 board/chip 组合仍严格取自 Apple 清单。
export const imageBuild = "27A5228h"
const supported = new Set(["12:32784","8:32784","14:32784","10:32784","8:33040","10:33040","10:32789","2:32789","12:32789","4:32789","14:32789","6:32789","10:33104","24:33040","26:33040","14:32800","10:32800","26:32800","8:33056","10:33056","6:32816","2:32816","8:33088","10:33088","16:33040","10:33025","12:33025","14:33025","8:33025","12:33040","14:33040","12:33056","14:33056","16:32816","4:33072","6:33072","12:33088","14:33088","12:32785","14:32785","36:33027","4:33027","36:32800","28:32784","38:32800","30:32784","24:32816","26:32816","4:32785","6:32785","20:32800","22:32800","28:32800","30:32800","20:33025","22:33025","4:33025","6:33025","4:33040","6:33040","12:32807","28:32807","14:32807","30:32807","8:32807","24:32807","10:32807","26:32807","16:33027","18:33027","8:33072","10:33072","60:32807","62:32807","56:32807","58:32807","10:24610","16:33056","18:33056","16:33042","18:33042","8:33027","10:33027","12:33027","14:33027","24:33027","26:33027","28:33027","30:33027","20:33042","22:33042","8:33058","10:33058","8:33042","10:33042","12:33042","14:33042","12:33058","14:33058","16:33074","18:33074","8:33074","10:33074","24:32784","12:33074","14:33074","26:32784","20:33074","22:33074","8:33090","10:33090","12:33090","14:33090","4:32816","22:32784","12:32800","22:33104","12:33104","14:33104","8:33104","4:33088","144:65025"])
export const supportsImage = (board: number, chip: number): boolean => supported.has(`${board}:${chip}`)
export const imageDigests = {
  PersonalizedDMG: "8d8e548cd9ce4f77d33dd1937c9d8890bc246d6c3c9bddbdea1a9e29c458672143e2fdd4924832801aa0858c3e44bb8b",
  LoadableTrustCache: "9ca53c2c24c7fcd840300c2b58a2531f87431bb49a32c579431acd28d0473a3cb3ebc8ae45cffc5f3c516ee9eddc296a",
} as const
// 固定到已验证的清单版本；升级时必须一起更新支持列表、长度与摘要。
export const imageRevision = "e2aaeac89ca8fa56c2fa1f144d182994e07a525b"
export const imageCacheDirectory = (): string => `${FileManager.appGroupDocumentsDirectory}/tf-relay/developer-image/${imageBuild}`
// 两种镜像共用完整性校验和原子下载，资源定义与缓存目录保持隔离。
export const readImageAssets = async (stop: () => boolean = () => false, report: PreparationReport = () => {}): Promise<{ image: Uint8Array; trustcache: Uint8Array }> => {
  const [trustcache, image] = await readVerifiedImageFiles(imageCacheDirectory(), "PersonalizedImages/Xcode_iOS_DDI_Personalized", imageRevision, [
    { name: "Image.dmg.trustcache", digest: imageDigests.LoadableTrustCache, size: 1895 },
    { name: "Image.dmg", digest: imageDigests.PersonalizedDMG, size: 15733248 },
  ], stop, report)
  return { image, trustcache }
}
