import { useObservable } from "scripting"
import { getAuthStateSnapshot } from "./useAuth"

/** Tab 页面对应的 value 值 */
export const Tab = {
  Search: 0,   // 搜索
  Download: 1, // 下载
  Settings: 2, // 设置
  Purchased: 3, // 已购
  TestFlight: 4,
} as const

export type TabValue = (typeof Tab)[keyof typeof Tab]

let _selection: ReturnType<typeof useObservable<number>> | null = null

/**
 * Tab 选择 Hook
 *
 * @param initialTab 初始选中的 Tab，已登录默认 `Tab.Download`
 * @returns 可观察的 selection，传给 `<TabView selection={...}>`
 *
 * @example
 * // 默认打开下载页，未登录时打开账号页
 * const selection = useTabs()
 *
 * // 指定打开已购页
 * const selection = useTabs(Tab.Purchased)
 */
const getDefaultTab = () => getAuthStateSnapshot().isLoggedIn ? Tab.Download : Tab.Settings

export const useTabs = (initialTab: TabValue = getDefaultTab()) => {
  const selection = useObservable<number>(initialTab)
  _selection = selection
  return selection
}

/** 静态读取当前 Tab，不订阅后续 Tab 变化。 */
export const getCurrentTab = (): TabValue =>
  (_selection?.value ?? getDefaultTab()) as TabValue

export const subscribeToTabs = (listener: (tab: number) => void) => {
  const selection = _selection
  selection?.subscribe(listener)
  return () => selection?.unsubscribe(listener)
}

/**
 * 全局切换 Tab（任意位置可调用）
 *
 * @param value 目标 Tab，例如 `Tab.Settings`
 *
 * @example
 * switchTab(Tab.Settings) // 跳到设置页
 * switchTab(Tab.Purchased) // 跳到已购页
 */
export const switchTab = (value: TabValue) => {
  withAnimation(() => _selection?.setValue(value))
}
