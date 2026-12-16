import { HomeDashboard } from "./page/home/dashboard"

/**
 * Scripting Home tab entry. Mounted by the app — do not Navigation.present
 * or Script.exit from this file. Script.env === "home_screen".
 */
export default function HomeScreenDefaultUI() {
  return <HomeDashboard />
}
