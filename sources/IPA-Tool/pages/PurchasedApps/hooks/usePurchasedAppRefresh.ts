import { useEffect, useState } from "scripting"
import type { RegisterPurchasedAppUpdate } from "../model/types"

/** 订阅当前 App 的字段更新，只让当前卡片重新执行。 */
export function usePurchasedAppRefresh(
  appId: string,
  registerUpdate: RegisterPurchasedAppUpdate,
) {
  const [, refresh] = useState(0)

  useEffect(
    () => registerUpdate(appId, () => {
      withAnimation(() => refresh(value => value + 1))
    }),
    [appId, registerUpdate],
  )
}
