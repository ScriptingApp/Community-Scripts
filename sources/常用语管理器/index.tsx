import { Script, Navigation } from "scripting";
import { View } from "./page";

(async () => {
  await Navigation.present({
    element: <View />,
    // modalPresentationStyle: "fullScreen",
  });
})()
  .catch(async (e) => {
    await Dialog.alert({
      title: "错误",
      message: e.message,
    });
  })
  .finally(() => {
    Script.exit();
  });
