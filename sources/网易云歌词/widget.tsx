import { Widget, Text } from "scripting";
import { getLyrics } from "./util/api";
import { View as AccessoryRectangular } from "./widget/accessoryRectangular";
import { View as SystemSmall } from "./widget/systemSmall";
import { View as SystemMedium } from "./widget/systemMedium";
import { View as SystemLarge } from "./widget/systemLarge";

(async () => {
  const data = await getLyrics();
  switch (Widget.family) {
    case "systemSmall": {
      Widget.present(<SystemSmall data={data} />);
      break;
    }
    case "systemMedium": {
      Widget.present(<SystemMedium data={data} />);
      break;
    }
    case "systemLarge": {
      Widget.present(<SystemLarge data={data} />);
      break;
    }
    // case "systemExtraLarge": {}
    // case "accessoryCircular": {}
    // case "accessoryInline": {}
    case "accessoryRectangular": {
      Widget.present(<AccessoryRectangular data={data} />);
      break;
    }
    default:
      throw new Error("未适配");
  }
})().catch((e) => {
  console.log(e);
  Widget.present(<Text>{String(e)}</Text>);
});
