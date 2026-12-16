import { Path } from "scripting"
import type { DownloadTaskDown } from "../../hooks/useAppsState"
import { ipaPath, zipPath } from "../../utils/downloadPaths"
import { isTestFlightPackage } from "../../utils/testFlightPackage"
import { writeTestFlightAuthorization, type TestFlightAuthorization } from "./testFlightAuthorization"
import type { StoreAuthorization } from "../downloadMaterials"
import { tr } from "../../localization"

/**
 * 授权 IPA 文件（本地处理）
 * @param params 授权参数
 * @returns IPA 文件路径
 */
export const authorizeApp = async (
  down: DownloadTaskDown,
  authorization: TestFlightAuthorization | StoreAuthorization | undefined,
  assertActive?: () => void,
  onPublished?: () => void,
) => {
  const sourcePath = zipPath(down)
  const targetPath = ipaPath(down)
  const archive = Archive.openForMode(sourcePath, "update")
  if (down.tf) {
    if (!authorization || "metadata" in authorization) throw new Error(tr("缺少 TestFlight 下载授权"))
    await writeTestFlightAuthorization(archive, down, authorization)
    assertActive?.()
    if (FileManager.existsSync(targetPath)) throw new Error(tr("已有同名 TestFlight IPA，请先移走旧文件"))
    FileManager.renameSync(sourcePath, targetPath)
    onPublished?.()
    return targetPath
  }

  if (!authorization || !("metadata" in authorization))
    throw new Error(tr("缺少有效的商店下载授权，请删除任务后重新下载"))
  if (FileManager.existsSync(targetPath) && isTestFlightPackage(targetPath))
    throw new Error(tr("已有同名 TestFlight IPA，请先移走旧文件"))
  const sc_Info = archive
    .getEntryPaths()
    .find(p => p.includes("app/SC_Info/") && p.endsWith(".supp"))
    ?.replace("supp", "sinf")?.replace(/\.v\d+(?=\.sinf$)/, "")
  if (!sc_Info) throw new Error("SC_Info not found in IPA")

  const iTunesMetadata = Data.fromRawString(authorization.metadata)!
  archive.addFileEntrySync(
    Path.join("iTunesMetadata.plist"),
    iTunesMetadata.size,
    (offset, length) => iTunesMetadata.slice(offset, offset + length)
  )

  const sinfData = authorization.sinf
  archive.addFileEntrySync(
    Path.join(sc_Info),
    sinfData.size,
    (offset, length) => sinfData.slice(offset, offset + length)
  )

  FileManager.renameSync(sourcePath, targetPath)
  return targetPath
}
