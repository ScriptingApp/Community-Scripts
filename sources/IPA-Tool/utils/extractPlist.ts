import { plist, type PlistValue } from "./plist"
import { tr } from "../localization"
/**
 * 从 Archive 中提取并解析 Plist 文件
 * 自动识别 XML 和二进制格式
 *
 * @param archive - Archive 对象
 * @param targetPath - 要提取的 plist 文件路径
 * @param callback - 解析成功后的回调函数，接收解析后的数据
 *
 * @example
 * ```ts
 * await extractAndParsePlist<ITunesMetadata>(
 *   archive,
 *   "iTunesMetadata.plist",
 *   (data) => {
 *     const { bundleDisplayName, itemId } = data;
 *     state[itemId] = { name: bundleDisplayName };
 *   }
 * );
 * ```
 */
export const extractAndParsePlist = async <T extends PlistValue = PlistValue>(
  archive: Archive,
  targetPath: string,
  callback: (data: T) => void
): Promise<void> => {
  const chunks: Data[] = []
  await archive.extract(targetPath, chunk => chunks.push(chunk))
  try {
    const bytes = Data.combine(chunks).toUint8Array()
    const header = bytes && String.fromCharCode(...bytes.slice(0, 6))
    if (!bytes || !(header?.startsWith("<?xml") || header === "bplist")) {
      throw new Error(tr("不支持的 Plist 格式"))
    }
    callback(plist.parse(bytes) as T)
  } catch (error) {
    throw new Error(tr("提取并解析 Plist 文件失败: {0}", error instanceof Error ? error.message : String(error)))
  }
}
