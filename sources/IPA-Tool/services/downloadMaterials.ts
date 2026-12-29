import type { DownloadTaskDown } from "../hooks/useAppsState"
import { downloadMaterials } from "../modules/DownloadMaterials"
import { taskTestFlightFingerprint } from "../utils/testFlightIdentity"
import { tr } from "../localization"

export const downloadMaterialKey = ({
  tf, accountEmail, storePlatform, ...identity
}: Pick<DownloadTaskDown, "tf" | "accountEmail" | "storePlatform" | "id" | "externalVersionId" | "buildNumber" | "tfEnvironment">) => {
  const account = accountEmail?.trim().toLowerCase()
  const fingerprint = tf ? taskTestFlightFingerprint(identity) :
    identity.id && identity.externalVersionId && storePlatform
      ? `store:${JSON.stringify([storePlatform, identity.id, identity.externalVersionId])}`
      : undefined
  if (account && fingerprint) return JSON.stringify([fingerprint, account])
}

export const removeTaskMaterials = async (down: Parameters<typeof downloadMaterialKey>[0]) => {
  const key = downloadMaterialKey(down)
  if (key) await downloadMaterials.remove(key)
}

export type StoreAuthorization = { sinf: Data; metadata: string }

const storeSinfData = (sinf: unknown): Data | null => {
  if (sinf instanceof Data) return sinf
  if (typeof sinf === "string") return Data.fromBase64String(sinf.replace(/\s/g, ""))
  if (!sinf || typeof sinf !== "object") return null
  const bytes = Array.from(sinf instanceof Uint8Array ? sinf : Object.values(sinf), Number)
  return bytes.length && bytes.every(value => Number.isInteger(value) && value >= 0 && value <= 255)
    ? Data.fromIntArray(bytes) : null
}

export const readStoreAuthorization = (rawSinf: unknown, metadata: string): StoreAuthorization => {
  const sinf = storeSinfData(rawSinf)
  if (!sinf?.size || !metadata) throw new Error(tr("商店下载响应缺少有效授权材料"))
  return { sinf, metadata }
}

export const loadStoreAuthorization = async (down: DownloadTaskDown): Promise<StoreAuthorization> => {
  const key = downloadMaterialKey(down)
  const materials = key ? await downloadMaterials.get(key) : null
  const sinf = materials?.sinf ? Data.fromBase64String(materials.sinf) : null
  if (!sinf?.size || !materials?.metadata)
    throw new Error(tr("缺少有效的商店下载授权，请删除任务后重新下载"))
  return { sinf, metadata: materials.metadata }
}
