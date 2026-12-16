import { Script, Navigation } from "scripting";
import { View } from "./page";

(async () => {
  await Navigation.present({
    element: <View />,
    // modalPresentationStyle: "fullScreen",
  });
})().finally(Script.exit);
