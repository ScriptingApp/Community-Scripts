import { HomeScreenPage } from "./HomeScreenPage"

/**
 * Scripting Home 标签入口。由 App 直接挂载，不在此处调用
 * Navigation.present 或 Script.exit。
 */
export default function HomeScreenDefaultUI() {
  return <HomeScreenPage />
}
