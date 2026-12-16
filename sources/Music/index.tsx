import { Navigation, Script } from "scripting";
import { View } from "./page";

(async () => {
  await Navigation.present({
    element: <View />,
    // modalPresentationStyle: "fullScreen",
  });
})()
  .catch((e) => console.log(e))
  .finally(Script.exit);
