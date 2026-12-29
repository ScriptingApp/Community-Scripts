import { tr } from "../../localization"

export const getIPAAppRoot = (entries: Iterable<string>) => {
  const roots = new Set<string>()
  for (const path of entries) {
    const match = /^(Payload\/[^/\\\x00-\x1f]+\.app\/)(?:Contents\/)?Info\.plist$/.exec(path)
    if (match) roots.add(match[1])
  }
  if (roots.size !== 1) throw new Error(tr("未找到唯一的主 App"))
  return [...roots][0]
}

export const getSinfDestinations = (root: string, manifest: unknown) => {
  const invalidManifest = () => new Error(tr("SINF 路径清单无效或为空"))
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) throw invalidManifest()
  const destinations = new Set<string>()
  for (const key of ["SinfPaths", "SinfReplicationPaths"]) {
    const paths = (manifest as Record<string, unknown>)[key]
    if (paths === undefined) continue
    if (!Array.isArray(paths)) throw invalidManifest()
    for (const path of paths) {
      if (typeof path !== "string" || !path.endsWith(".sinf") || /[\\\x00-\x1f]/.test(path) ||
          path.split("/").some(part => !part || part === "." || part === ".."))
        throw invalidManifest()
      destinations.add(root + path)
    }
  }
  if (!destinations.size) throw invalidManifest()
  return destinations
}
