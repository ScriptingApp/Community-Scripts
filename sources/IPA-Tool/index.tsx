import { Navigation, Script, useEffect } from "scripting"
import "./polyfill"
import type { LaunchRequest } from "./hooks/useLaunchAction"
import { initServerManager } from "./services/server"
import { closeRsd } from "./services/rsd"
import { closeAuthRuntime } from "./web-sap-signer/runtime"
import TabViewApp from "./pages"

const readLaunchRequest = (): LaunchRequest | undefined => {
  const { fileURLs, urls } = Script.queryParameters
  if (typeof fileURLs === "string") return { kind: "fileURLs", payload: fileURLs }
  if (typeof urls === "string") return { kind: "urls", payload: urls }
}

const launchRequest = readLaunchRequest()

function LaunchAction({ request }: { request: LaunchRequest }) {
  const { useLaunchAction } = require("./hooks/useLaunchAction") as typeof import("./hooks/useLaunchAction")
  useLaunchAction(request)
  return null
}

function App() {
  useEffect(initServerManager, [])
  if (!launchRequest) return <TabViewApp />
  return <><TabViewApp /><LaunchAction request={launchRequest} /></>
}

Navigation.present({
  element: <App />,
  modalPresentationStyle: "overFullScreen"
}).finally(async () => {
  try {
    closeAuthRuntime()
    await closeRsd()
  } finally {
    Script.exit()
  }
})
