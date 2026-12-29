import { Path } from "scripting"
import { tr } from "../localization"
import { isDownloadZipFileName } from "./downloadPaths"

type DirectorySnapshot = { path: string; entries: Promise<string[] | undefined> }

let startupDirectory: DirectorySnapshot | undefined

export const readStartupDownloadDirectory = (folder: string): DirectorySnapshot => {
  const path = Path.join(FileManager.documentsDirectory, folder)
  const entries = Promise.try(() => FileManager.existsSync(path) ? FileManager.readDirectory(path) : [])
    .catch(error => {
      console.log(tr("未清除临时 ZIP：{0}", String(error)))
      return undefined
    })
  return startupDirectory = { path, entries }
}

export const invalidateStartupDownloadDirectory = () => { startupDirectory = undefined }

export const readDownloadDirectory = async (path: string) => {
  const startup = startupDirectory
  invalidateStartupDownloadDirectory()
  const entries = startup?.path === path ? await startup.entries : undefined
  return entries ?? (FileManager.existsSync(path) ? FileManager.readDirectorySync(path) : [])
}

export const removeOrphanDownloadZips = async (directory: DirectorySnapshot, protectedNames: ReadonlySet<string>) => {
  const entries = await directory.entries
  if (!entries) return
  for (const name of entries) {
    if (protectedNames.has(name) || !isDownloadZipFileName(name)) continue
    const file = Path.join(directory.path, name)
    try {
      if (await FileManager.isFile(file)) await FileManager.remove(file)
    } catch (error) {
      console.log(tr("未清除临时 ZIP：{0}", String(error)))
    }
  }
}
