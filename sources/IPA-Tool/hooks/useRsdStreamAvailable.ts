import { useEffect, useState } from "scripting"
import { AppConfig, onConfigChange } from "../constants/AppConfig"
import { isRsdStreamAvailable, onRsdStreamAvailabilityChange } from "../services/rsd"

const canStartStream = () =>
  AppConfig.install.method === "loopback" && AppConfig.streamInstall && isRsdStreamAvailable()

export const useRsdStreamAvailable = (eligible = true) => {
  const [ready, setReady] = useState(() => eligible && canStartStream())
  useEffect(() => {
    if (!eligible) return
    let available = ready
    const refresh = () => {
      const next = canStartStream()
      if (available === next) return
      available = next
      setReady(next)
    }
    const stopConfig = onConfigChange(key => {
      if (key === "install" || key === "streamInstall") refresh()
    })
    const stopRsd = onRsdStreamAvailabilityChange(refresh)
    refresh()
    return () => {
      stopConfig()
      stopRsd()
    }
  }, [eligible])
  return eligible && ready
}
