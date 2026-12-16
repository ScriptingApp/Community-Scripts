import { AppIntentManager, AppIntentProtocol, Widget, Script } from "scripting";

export const ReloadIntent = AppIntentManager.register({
  name: Script.name,
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    Widget.reloadAll();
  },
});
