import { useCallback, useRef } from "scripting"
import type { UseLoginToastReturn } from "../../../hooks/useLoginToast"
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"

export const useSearchPurchase = (showToast: UseLoginToastReturn["showToast"]) => {
  const purchasing = useRef(false)
  return useCallback(async (appId: string) => {
    if (purchasing.current) return
    purchasing.current = true
    try {
      showToast("loading", tr("购买中"))
      const { apiPurchaseApp } = await import("../../../services/api/storePurchase")
      const result = await apiPurchaseApp(appId)
      if (result === "alreadyOwned") return showToast("info", tr("已购买"))
      showToast("success", tr("购买成功"))
    } catch (error) {
      showToast("error", displayError(error, "购买失败，请重试"))
    } finally {
      purchasing.current = false
    }
  }, [showToast])
}
