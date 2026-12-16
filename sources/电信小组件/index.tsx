import { Navigation, Script } from "scripting";
import { View } from "./page";
// import { telecom } from "./util/telecom";

(async () => {
  await Navigation.present(<View />);
})()
  .catch((e) => console.log(e))
  .finally(Script.exit);
