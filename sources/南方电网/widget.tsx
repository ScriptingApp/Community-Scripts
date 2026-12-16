import { Widget } from "scripting"
import { DEFAULT_WIDGET_RELOAD_MINUTES } from "./constants"
import { WidgetErrorView, WidgetView } from "./components/widget_view"
import { fetchWidgetData, shouldSkipRemoteFetch } from "./services/power"
import { readSettings, readWidgetCache } from "./storage"

async function run() {
  const settings = readSettings()
  const cached = readWidgetCache()

  try {
    console.log("[CSG] widget:start", JSON.stringify({
      paymentNumber: settings.paymentNumber,
      selectedAccount: settings.selectedAccount?.accountNumber ?? null,
      linkedAccounts: settings.linkedAccounts.length,
      customerNumber: settings.customerNumber,
    }))
    if (cached) {
      console.log("[CSG] widget:presentCached", cached.refreshedAt)
      Widget.present(<WidgetView data={cached} />, {
        policy: "after",
        date: new Date(Date.now() + 15 * 60 * 1000),
      })
    }

    const skipDecision = shouldSkipRemoteFetch(settings)
    console.log("[CSG] widget:skipDecision", JSON.stringify(skipDecision))
    if (skipDecision.skip && cached) {
      return
    }

    const data = await fetchWidgetData(settings)
    console.log("[CSG] widget:present")
    Widget.present(<WidgetView data={data} />, {
      policy: "after",
      date: new Date(Date.now() + DEFAULT_WIDGET_RELOAD_MINUTES * 60 * 1000),
    })
  } catch (error: any) {
    console.log("[CSG] widget:error", String(error?.message ?? error))
    if (cached) {
      console.log("[CSG] widget:errorUseCached", cached.refreshedAt)
      Widget.present(<WidgetView data={cached} />, {
        policy: "after",
        date: new Date(Date.now() + 15 * 60 * 1000),
      })
      return
    }
    Widget.present(<WidgetErrorView message={String(error?.message ?? error)} />)
  }
}

run()
