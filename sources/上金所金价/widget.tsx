import { Widget, Text } from "scripting";
import { fetchGoldPrice } from "./util/api";

import { View as SystemSmallView } from "./widget/family/small";
// import { View as SystemMediumView } from "./widget/family/medium";
// import { View as SystemLargeView } from "./widget/family/large";

(async () => {
  const type = "Au99.99";
  const { time: data } = await fetchGoldPrice(type);

  switch (Widget.family) {
    case "systemSmall":
      Widget.present(<SystemSmallView data={data} type={type} />);
      break;
    // case "systemMedium":
    //   Widget.present(<SystemMediumView data={data} />);
    //   break;
    // case "systemLarge":
    //   Widget.present(<SystemLargeView data={data} />);
    //   break;
    default:
      throw new Error("Unsupported widget size");
  }
})().catch((e) => {
  Widget.present(<Text>{String(e)}</Text>);
});
