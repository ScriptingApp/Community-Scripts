import { useEffect, useState } from "scripting"
import { AppConfig, onConfigChange } from "../constants/AppConfig"

export const useStreamInstallEnabled = () => {
  const [enabled, setEnabled] = useState(() => AppConfig.streamInstall)
  useEffect(() => {
    const unsubscribe = onConfigChange((_, value) => setEnabled(value), "streamInstall")
    setEnabled(AppConfig.streamInstall)
    return unsubscribe
  }, [])
  return enabled
}
