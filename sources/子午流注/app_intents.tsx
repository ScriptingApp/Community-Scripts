import { AppIntentManager, AppIntentProtocol, Script, Widget } from "scripting";
import { IntentStorage } from "./util/intent";

export const TypeIntent = AppIntentManager.register({
  name: Script.name,
  protocol: AppIntentProtocol.AppIntent,
  perform: async (params: undefined) => {
    IntentStorage.set(!IntentStorage.get());
    Widget.reloadUserWidgets();
  }
})

