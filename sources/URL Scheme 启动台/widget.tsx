import { Widget, Text } from "scripting";

import { View as SystemSmallView } from "./widget/family/small";
import { View as SystemMediumView } from "./widget/family/medium";
import { View as SystemLargeView } from "./widget/family/large";

(async () => {
  switch (Widget.family) {
    case "systemSmall":
      Widget.present(<SystemSmallView />);
      break;
    case "systemMedium":
      Widget.present(<SystemMediumView />);
      break;
    case "systemLarge":
      Widget.present(<SystemLargeView />);
      break;
    default:
      throw new Error("Unsupported widget size");
  }
})().catch((e) => {
  Widget.present(<Text>{String(e)}</Text>);
});
