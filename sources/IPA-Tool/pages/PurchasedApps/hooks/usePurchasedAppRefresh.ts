import { useEffect, useState } from "scripting"
import type { RegisterPurchasedAppUpdate } from "../model/types"

/** 补齐资料后仅更新当前卡片，沿用原位过渡。 */
export const usePurchasedAppRefresh = (appId: string, registerUpdate: RegisterPurchasedAppUpdate) => {
  const [, refresh] = useState(0)

  useEffect(
    () => registerUpdate(appId, () => {
      void withAnimation(() => refresh(value => value + 1))
    }),
    [appId, registerUpdate],
  )
}
