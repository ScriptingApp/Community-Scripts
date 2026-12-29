import { Path } from "scripting"
import { taskTestFlightEnvironment, taskTestFlightFingerprint, type TestFlightPackageIdentity } from "./testFlightIdentity"
import { testFlightEnvironmentIds } from "../types/TestFlightEnvironment"
import { tr } from "../localization"

type PackageIdentity = TestFlightPackageIdentity & {
  id: string
  name: string
  folder: string
  displayVersion?: string
  tf?: boolean
  ipaFileKey?: string
}

export const downloadTaskKey = (item: TestFlightPackageIdentity & { id: string; tf?: boolean }) =>
  item.tf ? taskTestFlightFingerprint(item) ?? "" : item.id

export const packageKey = ({ name, displayVersion = "", tf, ipaFileKey }: PackageIdentity) =>
  (tf && ipaFileKey) || `${name}${tf ? "_tf_" : "_"}${displayVersion}`

export const zipFileName = (down: PackageIdentity) => {
  if (!down.tf) return `${down.id}-${down.name}.zip`
  const environment = taskTestFlightEnvironment(down.tfEnvironment)
  if (!environment || !down.externalVersionId) throw new Error(tr("TestFlight 材料环境无效"))
  return `tf-${down.id}-${encodeURIComponent(down.externalVersionId)}-${environment}-${down.name}.zip`
}

const temporaryZipName = new RegExp(
  String.raw`^(?:\d+|tf-\d+-(?:[A-Za-z0-9_.!~*'()-]|%[0-9A-F]{2})+-(?:${testFlightEnvironmentIds.join("|")}))-[^/\\\x00-\x1f]+\.zip$`,
)

export const isDownloadZipFileName = (name: string) => name.endsWith(".zip") && temporaryZipName.test(name)

export const zipPath = (down: PackageIdentity) =>
  Path.join(FileManager.documentsDirectory, down.folder, zipFileName(down))

export const ipaPath = (down: PackageIdentity) =>
  Path.join(FileManager.documentsDirectory, down.folder, `${packageKey(down)}.ipa`)
