import { tr } from "../localization"
import type { ArchiveWithOptionalStreaming } from "./readTestFlightPlist"
const maximumIconBytes = 1024 * 1024

const field = (value: unknown, key: string): unknown =>
  value && typeof value === "object" ? Reflect.get(value, key) : undefined

const iconNames = (value: unknown) => Array.isArray(value) ? value.filter(
  (name): name is string => typeof name === "string" && !!name && !/[/\\]/.test(name),
) : []

const primaryIcons = (info: Record<string, unknown>, key: string) =>
  iconNames(field(field(info[key], "CFBundlePrimaryIcon"), "CFBundleIconFiles"))

const candidatePath = (archive: Archive, path: string, info: Record<string, unknown>) => {
  const bundle = path.replace(/Info\.plist$/, "")
  const entries = archive.getEntryPaths().filter(entry => entry.startsWith(bundle))
  const groups = [
    primaryIcons(info, "CFBundleIcons"),
    primaryIcons(info, "CFBundleIcons~ipad"),
    iconNames(info.CFBundleIconFiles),
    iconNames([info.CFBundleIconFile]),
  ]
  for (const names of groups) {
    for (const name of names.slice().reverse()) {
      const stem = name.replace(/\.(png|icns)$/i, "")
      const candidates = entries.flatMap(entry => {
        const relative = entry.slice(bundle.length).replace(/^Resources\//, "")
        if (!relative.startsWith(stem)) return []
        const suffix = relative.slice(stem.length).match(/^(?:@([123])x)?(?:~(?:ipad|iphone))?\.(?:png|icns)$/i)
        return suffix ? [{ entry, scale: Number(suffix[1] ?? 1) }] : []
      })
      if (candidates.length) return candidates.sort((left, right) => right.scale - left.scale)[0].entry
    }
  }
}

export const readTestFlightPackageIcon = async (archive: ArchiveWithOptionalStreaming, path: string, info: Record<string, unknown>) => {
  try {
    const member = candidatePath(archive, path, info)
    if (!member) return
    const expected = archive.getEntry(member)?.uncompressedSize
    if (!expected || expected > maximumIconBytes) return
    const chunks: Data[] = []
    let bytes = 0
    const append = (chunk: Data) => {
      bytes += chunk.size
      if (bytes > expected) throw new Error(tr("TF 图标长度异常"))
      chunks.push(chunk)
    }
    if (typeof archive.extractStream === "function") {
      for await (const chunk of archive.extractStream(member)) append(chunk)
    } else {
      archive.extractSync(member, append)
    }
    if (bytes !== expected) return
    const image = UIImage.fromData(Data.combine(chunks))
    return image?.toPNGData()?.toBase64String()
  } catch {
    return undefined
  }
}
