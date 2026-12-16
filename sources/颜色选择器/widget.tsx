import { Widget, Text } from "scripting";
import { View as SystemView } from "./widget/system";

(async () => {
  switch (Widget.family) {
    case "systemSmall":
      Widget.present(<SystemView />);
      break;
    case "systemMedium":
      Widget.present(<SystemView />);
      break;
    case "systemLarge":
      Widget.present(<SystemView />);
      break;
    default:
      throw new Error("Unsupported widget size");
  }
})().catch((e) => {
  Widget.present(<Text>{String(e)}</Text>);
});
