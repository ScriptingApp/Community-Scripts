import { Navigation, Script } from "scripting";
import { View } from "./page";
// import { ssh } from "./util/ssh";

(async () => {
  await Navigation.present({
    element: <View />,
    modalPresentationStyle: "fullScreen",
  });
  // await ssh.close();
})()
  .catch(async (e) => {
    await new Promise((resolve) => {
      console.present().then(resolve);
      console.error(e);
    });
  })
  .finally(Script.exit);
