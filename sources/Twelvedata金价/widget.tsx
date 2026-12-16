import { Widget, Text } from "scripting";
import { fetchGoldPrice } from "./util/fetchGold";

import { View as SystemSmallView } from "./widget/family/small";
// import { View as SystemMediumView } from "./widget/family/medium";
// import { View as SystemLargeView } from "./widget/family/large";

(async () => {
  const data = await fetchGoldPrice();
  if (data?.message) throw new Error(data.message);

  switch (Widget.family) {
    case "systemSmall":
      Widget.present(<SystemSmallView data={data} />);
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
