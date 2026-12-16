import { useMemo } from "scripting"
import { useBusState } from "../../../hooks/useBusState"
import type { AccountProgressSource } from "../../../accounts/progress"
import type { AccountSyncStatus } from "../../../accounts/types"

export const useAccountSync = (id: string, source?: AccountProgressSource): AccountSyncStatus | undefined => {
  const scoped = useMemo(() => ({
    read: () => source?.read(id),
    subscribe: (notify: () => void) => source?.subscribe(id, notify) ?? (() => {}),
  }), [id, source])
  return useBusState(scoped)
}
