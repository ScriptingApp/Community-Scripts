import { Navigation, Script } from "scripting";
import { ffmpeg } from "./util/class";
import { View } from "./page";
(async () => {
  await ffmpeg.init();
  await Navigation.present(<View />);
})()
  .catch((e) => console.error(e))
  .finally(Script.exit);
