import { Navigation, Path, Script } from "scripting";
import { View as SettingView } from "./page/setting";
import { View as IntentView } from "./page/intent";
import { github } from "./util/github";

(async () => {
  return await Navigation.present(<SettingView />);
  // test
  // const [path] = await DocumentPicker.pickFiles();
  // if (!path) return;

  // github.Local_Path = path;
  // await Navigation.present({
  //   element: <IntentView />,
  //   // modalPresentationStyle: "fullScreen",
  // });
})()
  .catch(async (e) => {
    await new Promise((resolve) => {
      console.present().then(resolve);
      console.error(e);
    });
  })
  .finally(Script.exit);
