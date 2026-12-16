import { AppEvents, Navigation, Script, useEffect, useState } from "scripting"
import "./polyfill"
import type { LaunchRequest } from "./hooks/useLaunchAction"
import { getAppLanguage, onLanguageChange, refreshSystemLanguage } from "./localization"
import { initServerManager } from "./services/server"
import TabViewApp from "./pages"

function LaunchAction({ request }: { request: LaunchRequest }) {
  const { useLaunchAction } = require("./hooks/useLaunchAction") as typeof import("./hooks/useLaunchAction")
  useLaunchAction(request)
  return null
}

const { fileURLs, urls } = Script.queryParameters
const launchRequest: LaunchRequest | undefined = typeof fileURLs === "string"
  ? { kind: "fileURLs", payload: fileURLs }
  : typeof urls === "string" ? { kind: "urls", payload: urls } : undefined

const App = () => {
  const [language, setLanguage] = useState(getAppLanguage)
  useEffect(() => {
    initServerManager()
    const unsubscribe = onLanguageChange(setLanguage)
    const onPhase = (phase: string) => { if (phase === "active") refreshSystemLanguage() }
    AppEvents.scenePhase.addListener(onPhase)
    return () => {
      unsubscribe()
      AppEvents.scenePhase.removeListener(onPhase)
    }
  }, [])

  const tabs = <TabViewApp language={language} />
  return launchRequest
    ? <>{tabs}<LaunchAction request={launchRequest} /></>
    : tabs
}

Navigation.present({
  element: <App />,
  modalPresentationStyle: "overFullScreen"
}).then(() => Script.exit())
