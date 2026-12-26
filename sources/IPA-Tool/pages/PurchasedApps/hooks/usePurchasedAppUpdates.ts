import { useCallback, useRef } from "scripting"
import type {
  PurchasedAppItem,
  PurchasedAppPatch,
  RegisterPurchasedAppUpdate,
  UpdatePurchasedApp,
} from "../model/types"

type PurchasedAppUpdateListeners = Map<string, Set<(change: PurchasedAppPatch) => void>>

/** 原地补充唯一源数据，并只通知对应 App 的卡片重新渲染。 */
export const usePurchasedAppUpdates = (items: PurchasedAppItem[], onUpdated: (item: PurchasedAppItem) => void) => {
  const itemsRef = useRef(items)
  const listenersRef = useRef<PurchasedAppUpdateListeners>(new Map())
  itemsRef.current = items

  const updateItem = useCallback<UpdatePurchasedApp>((item, patch) => {
    if (!itemsRef.current.includes(item)) return
    const listeners = listenersRef.current.get(item.id)

    const fieldsToFill = Object.fromEntries(
      Object.entries(patch).filter(([key, value]) => {
        const current = item[key as keyof PurchasedAppItem]
        return (
          current === undefined ||
          current === null ||
          current === ""
        ) && value !== undefined && value !== ""
      }),
    ) as PurchasedAppPatch

    if (!Object.keys(fieldsToFill).length) return
    Object.assign(item, fieldsToFill)
    listeners?.forEach(listener => listener(fieldsToFill))
    onUpdated(item)
  }, [onUpdated])

  const registerUpdate = useCallback<RegisterPurchasedAppUpdate>(
    (appId, listener) => {
      const listeners = listenersRef.current.get(appId) ?? new Set()
      listeners.add(listener)
      listenersRef.current.set(appId, listeners)

      return () => {
        listeners.delete(listener)
        if (!listeners.size) listenersRef.current.delete(appId)
      }
    },
    [],
  )

  return { updateItem, registerUpdate }
}
