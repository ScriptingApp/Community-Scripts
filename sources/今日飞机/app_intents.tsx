import { AppIntentManager, AppIntentProtocol, Widget, Script } from "scripting";
import { getStatus, setStatus } from "./util/status";

export const RefreshIntent = AppIntentManager.register({
  name: Script.name,
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    setStatus(!getStatus());
    Widget.reloadAll();
  },
});
