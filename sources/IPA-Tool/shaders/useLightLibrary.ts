import { useEffect, useMemo, useState } from "scripting"
import { loadProjectShaders, type ProjectShaders, type ShaderValue } from "../polyfill/shader"

let libraryPromise: Promise<ProjectShaders | null> | undefined
let cachedLibrary: ProjectShaders | null | undefined
let sweepShader: ShaderValue | undefined

const loadLightLibrary = () => libraryPromise ??= loadProjectShaders("shaders/testflight-lights.json")
  .then(result => cachedLibrary = result)
  .catch(() => {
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
  const shaders = useLightLibrary(active)
  return useMemo(() => shaders
    ? sweepShader ??= shaders.library.shader("testFlightSweepProfile", [shaders.argument.boundingRect])
    : undefined, [shaders])
}
