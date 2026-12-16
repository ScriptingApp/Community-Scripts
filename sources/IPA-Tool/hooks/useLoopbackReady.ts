import { useEffect, useState } from "scripting"
import { isLoopbackReady, onLoopbackReadyChange } from "../services/rsd"

export const useLoopbackReady = (eligible: boolean) => {
  const [ready, setReady] = useState(() => eligible && isLoopbackReady())
  useEffect(() => {
    if (!eligible) return
    const unsubscribe = onLoopbackReadyChange(setReady)
    setReady(isLoopbackReady())
    return unsubscribe
  }, [eligible])
  return eligible && ready
}
