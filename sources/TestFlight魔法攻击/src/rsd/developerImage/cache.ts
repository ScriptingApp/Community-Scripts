import { downloadImageFile } from "./download"
import type { PreparationReport } from "./progress"

type ImageFile = { name: string; digest: string; size: number }
// 同一运行中的下载不当作强退残留清理，两种资源各用自己的目录。
const activePartials = new Set<string>()
export const readVerifiedImageFiles = async (directory: string, path: string, revision: string, files: readonly ImageFile[], stop: () => boolean, report: PreparationReport): Promise<Uint8Array[]> => {
  const totalSize = files.reduce((total, file) => total + file.size, 0)
  let completedFiles = 0, downloaded = false
  const check = (): void => { if (stop()) throw new Error("操作已取消") }
  check()
  await FileManager.createDirectory(directory, true)
  for (const name of await FileManager.readDirectory(directory)) {
    check()
    const file = `${directory}/${name}`
    if (/^Image\.dmg(?:\.trustcache|\.cryptex_info|\.root_hash)?\.[0-9a-f-]{36}\.part$/i.test(name) && !activePartials.has(file)) await FileManager.remove(file)
  }
  const read = async ({ name, digest, size }: ImageFile): Promise<Uint8Array> => {
    const target = `${directory}/${name}`
    const verify = async (file: string): Promise<Uint8Array> => {
      check()
      const bytes = await FileManager.readAsBytes(file), data = Data.fromUint8Array(bytes)
      if (bytes.length !== size || !data || Crypto.sha384(data).toHexString() !== digest) throw new Error("开发者镜像校验失败，请重试下载")
      return bytes
    }
    if (await FileManager.exists(target)) {
      try { return await verify(target) }
      catch (error) { check(); await FileManager.remove(target) }
    }
    const urls = [
      `https://raw.githubusercontent.com/doronz88/DeveloperDiskImage/${revision}/${path}/${name}`,
      `https://cdn.jsdelivr.net/gh/doronz88/DeveloperDiskImage@${revision}/${path}/${name}`,
    ]
    let last: unknown
    for (const url of urls) {
      check()
      const partial = `${target}.${crypto.randomUUID()}.part`
      activePartials.add(partial)
      try {
        downloaded = true
        report({ stage: "download", completed: completedFiles, total: totalSize, item: name })
        await downloadImageFile(url, partial, size, stop, completed => report({ stage: "download", completed: completedFiles + completed, total: totalSize, item: name }))
        const bytes = await verify(partial)
        check()
        await FileManager.rename(partial, target)
        return bytes
      } catch (error) { last = error; check() }
      finally { await FileManager.remove(partial).catch(() => {}); activePartials.delete(partial) }
    }
    throw new Error(`无法下载开发者镜像，请检查网络后重试：${last instanceof Error ? last.message : String(last)}`)
  }
  const result: Uint8Array[] = []
  for (const file of files) {
    result.push(await read(file))
    completedFiles += file.size
  }
  if (downloaded) report({ stage: "verify" })
  return result
}
