import { Navigation, Script, Notification } from "scripting";
import { View } from "./page";

(async () => {
  await Navigation.present({
    element: <View />,
    // modalPresentationStyle: "fullScreen",
  });
})()
  .catch(async (e) => {
    await Notification.schedule({
      title: "错误",
      body: e.message,
    });
  })
  .finally(() => {
    Script.exit();
  });
