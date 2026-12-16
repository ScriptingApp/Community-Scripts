type PurchasedDateIndexListener = (index: number) => void
type PurchasedDateAppListener = (appId: string) => void

const indexListeners = new Set<PurchasedDateIndexListener>()
const scrollListeners = new Set<PurchasedDateAppListener>()

/** 在购买列表和日期菜单之间传递索引，不持有界面状态。 */
export const purchasedDateMenuAction = {
  publish(index: number) {
    indexListeners.forEach(listener => listener(index))
  },

  add(listener: PurchasedDateIndexListener) {
    indexListeners.add(listener)
  },

  remove(listener: PurchasedDateIndexListener) {
    indexListeners.delete(listener)
  },

  scrollTo(appId: string) {
    scrollListeners.forEach(listener => listener(appId))
  },

  addScroll(listener: PurchasedDateAppListener) {
    scrollListeners.add(listener)
  },

  removeScroll(listener: PurchasedDateAppListener) {
    scrollListeners.delete(listener)
  },
}
