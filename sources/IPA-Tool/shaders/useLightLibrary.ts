import { useEffect, useMemo, useState } from "scripting"

let libraryPromise: Promise<ShaderLibrary | null> | undefined
let cachedLibrary: ShaderLibrary | null | undefined
let sweepShader: Shader | undefined
const searchSweepShaders: [Shader?, Shader?] = []

const loadLightLibrary = () => libraryPromise ??= (async () => {
  if (typeof ShaderLibrary === "undefined" || !(await ShaderLibrary.getCapabilities()).projectLibraries) {
    cachedLibrary = null
    return null
  }
  return cachedLibrary = await ShaderLibrary.load("shaders/testflight-lights.json")
})().catch(() => {
  libraryPromise = undefined
  return null
})

export const useLightLibrary = (active = true) => {
  const [library, setLibrary] = useState(cachedLibrary)
  useEffect(() => {
    if (!active || library !== undefined) return
    let mounted = true
    void loadLightLibrary().then(result => { if (mounted) setLibrary(result) })
    return () => { mounted = false }
  }, [active, library])
  return library
}

export const useSweepLightShader = (active: boolean) => {
  const library = useLightLibrary(active)
  return useMemo(() => library
    ? sweepShader ??= library.shader("testFlightSweepProfile", [Shader.Argument.boundingRect])
    : undefined, [library])
}

export const useSearchSweepLightShader = (dark: boolean) => {
  const library = useLightLibrary()
  const profile = dark ? 0 : 1
  return useMemo(() => library
    ? searchSweepShaders[profile] ??= library.shader("searchCardGlassLight", [
      Shader.Argument.boundingRect, Shader.Argument.float(dark ? 1 : 1.14),
    ])
    : library, [library, profile])
}
