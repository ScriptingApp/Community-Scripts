import { useEffect, useState } from "scripting"
import type { RegisterPurchasedAppUpdate } from "../model/types"

/** 卡片资料与平台操作分开订阅，只更新当前 App 的对应部位。 */
export const usePurchasedAppRefresh = (
  appId: string,
  registerUpdate: RegisterPurchasedAppUpdate,
  channel: "details" | "platform" = "details",
) => {
  const [, refresh] = useState(0)

  useEffect(
    () => registerUpdate(appId, change => {
      const shouldRefresh = channel === "platform" ? change.lookupKind !== undefined
        : Object.keys(change).some(key => key !== "lookupKind")
      if (shouldRefresh) void withAnimation(() => refresh(value => value + 1))
    }),
    [appId, registerUpdate, channel],
  )
}
