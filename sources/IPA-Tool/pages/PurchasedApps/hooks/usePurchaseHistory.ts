import { AbortController, useEffect, useRef, useState } from "scripting"
import { getCurrentTab, Tab, type TabValue } from "../../../hooks/useTabs"
import { queryPurchaseHistory } from "../../../services/api"
import { displayError } from "../../../localization/feedback"
import type {
  PurchaseHistoryStatus,
  PurchasedAppItem,
} from "../model/types"

type PurchaseHistoryState = {
  status: Exclude<PurchaseHistoryStatus, "loading">
  items: PurchasedAppItem[]
  country: string
  error: string
}

type RefreshType = "account" | "pull"
type LoadingState = {
  status: "loading" | "idle"
  type: "account" | "pull" | null
}

const initialState: PurchaseHistoryState = {
  status: "unauthenticated",
  items: [],
  country: "",
  error: "",
}

/** 仅在已购页面可见时加载当前账号的购买历史。 */
export function usePurchaseHistory(account: string, currentTab: TabValue) {
  const [state, setState] = useState(initialState)
  const [loading, setLoading] = useState<LoadingState>({
    status: account ? "loading" : "idle",
    type: account ? "account" : null,
  })
  const loadedAccountRef = useRef("")
  const controllerRef = useRef<AbortController | null>(null)

  const reload = async (type: RefreshType = "pull"): Promise<void> => {
    const activeTab = getCurrentTab()
    if (activeTab !== Tab.Purchased || !account) return
    if (type === "pull" && loading.status === "loading") return

    if (type === "account") controllerRef.current?.abort()

    const controller = new AbortController()
    controllerRef.current = controller
    setLoading({
      status: "loading",
      type,
    })

    try {
      const result = await queryPurchaseHistory(controller.signal)
      loadedAccountRef.current = account

      const nextStatus = result.apps.length ? "ready" : "empty"
      const unchanged = type === "pull"
        && state.items.length === result.apps.length
      if (unchanged) return

      withAnimation(() => setState({
        status: nextStatus,
        items: result.apps,
        country: result.country,
        error: "",
      }))
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return
      if (type === "pull") return
      const message = displayError(error, "无法加载购买记录，请重试")
      withAnimation(() => setState({
        status: "error",
        items: [],
        country: "",
        error: message,
      }))
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null
        setLoading({ status: "idle", type: null })
      }
    }
  }

  useEffect(() => {
    const loadedAccount = loadedAccountRef.current
    if (!account || (loadedAccount && loadedAccount !== account)) {
      controllerRef.current?.abort()
      controllerRef.current = null
      loadedAccountRef.current = ""
      if (state.status !== "unauthenticated" || state.items.length) {
        withAnimation(() => setState(initialState))
      }
      if (!account) return
    }

    if (currentTab !== Tab.Purchased) return
    if (loadedAccountRef.current === account) return

    reload("account")
    return () => {
      controllerRef.current?.abort()
    }
  }, [account, currentTab])

  const status: PurchaseHistoryStatus = loading.status === "loading"
    && loading.type === "account"
    ? "loading"
    : state.status

  return { ...state, status, loading, reload }
}
