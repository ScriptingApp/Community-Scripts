import { readVerifiedImageFiles } from "./cache"
import { imageBuild, imageRevision } from "./asset"
import type { PreparationReport } from "./progress"

// 同一固定提交的 Cryptex BuildManifest；不能使用传统镜像的摘要或缓存。
export const cryptexIdentity = {
  chip: 0xff10, productClass: 0xf2, type: 3, subType: 2, nonceDomain: 4,
  useProductClass: true, version: "39.999.999.0.0,0", preauthorizationVersion: "39.999.999.0.0,0",
} as const
export const cryptexFiles = [
  { name: "Image.dmg.trustcache", size: 1895, key: "Cryptex1,GenericTrustCache", personalize: true, digest: "193fafc80dabda7672e2636776e7bc1dec047166c8d7c98978296d8cfc436b62d8a487f45b0e2f27e70f676bb6d0d8a8" },
  { name: "Image.dmg.cryptex_info", size: 430, key: "Cryptex1,CryptexInfoPlist", personalize: true, digest: "5cbe6442f2c854bb66fc58bbdc32a9a0f9ef94698479e94cc3f9367b9a86f3a66a8087c03e7e45613ba58db12c967001" },
  { name: "Image.dmg.root_hash", size: 229, key: "Cryptex1,GenericVolume", personalize: true, digest: "d0200c40a020fac3eb856eb827e7f7f1be13de1826705ec1d9fccb17064c1a9edb81f85b6ad21a445bf497d6cc6eda8f" },
  { name: "Image.dmg", size: 15895040, key: "Cryptex1,GenericDmg", personalize: false, digest: "8dd40c4af4d6a2a266242ed71f8bd8b776ac450dd337710d87841433b9c4f2a76ccdb7a7d3329cc640eb6da068529f52" },
] as const
export type CryptexAssets = { image: Uint8Array; trustcache: Uint8Array; info: Uint8Array; volumehash: Uint8Array }
export const cryptexCacheDirectory = (): string => `${FileManager.appGroupDocumentsDirectory}/tf-relay/developer-cryptex/${imageBuild}`
export const readCryptexAssets = async (stop: () => boolean, report: PreparationReport): Promise<CryptexAssets> => {
  const [trustcache, info, volumehash, image] = await readVerifiedImageFiles(cryptexCacheDirectory(), "PersonalizedImages/Xcode_iOS_DDI_Cryptex", imageRevision, cryptexFiles, stop, report)
  return { image, trustcache, info, volumehash }
}
