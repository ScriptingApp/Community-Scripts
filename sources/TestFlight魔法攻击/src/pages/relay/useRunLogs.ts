import { useMemo } from "scripting"
import type { LogSubscription } from "../../relay/runLog"
import { useBusState } from "../../hooks/useBusState"

export const useRunLogs = (logs: string, subscribeLogs?: LogSubscription): string => {
  const source = useMemo(() => {
    let snapshot = logs
    return {
      read: (): string => snapshot,
      subscribe: (notify: () => void): (() => void) => subscribeLogs?.(value => {
        if (snapshot === value) return
        snapshot = value
        notify()
      }) ?? (() => {}),
    }
  }, [logs, subscribeLogs])
  return useBusState(source)
}
