import { Navigation, Script } from "scripting";
import { View } from "./page/index";

(async () => {
  await Navigation.present({
    element: <View />,
    modalPresentationStyle: "fullScreen",
  });
})()
  .catch(async (e) => await new Promise((r) => (console.present().then(r), console.error(e))))
  .finally(Script.exit);
