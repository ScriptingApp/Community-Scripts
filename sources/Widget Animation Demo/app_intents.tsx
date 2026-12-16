import { AppIntentManager, AppIntentProtocol, Widget } from "scripting"
import { cardIndexKey, countKey } from "./const"

export const SetCardIndexIntent = AppIntentManager.register({
  name: "SetCarIndexIntent",
  protocol: AppIntentProtocol.AppIntent,
  perform: async (
    index: number
  ) => {
    console.log("Index:", index)
    Storage.set(cardIndexKey, index)

    Widget.reloadAll()
  }
})

export const IncreaseCountIntent = AppIntentManager.register({
  name: "IncreaseCountIntent",
  protocol: AppIntentProtocol.AppIntent,
  perform: async (_: void) => {
    const count = Storage.get<number>(countKey) ?? 0
    Storage.set(countKey, count + 1)
    Widget.reloadAll()
  }
})
