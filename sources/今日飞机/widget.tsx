import { Widget, Text } from "scripting";
import { getStatus } from "./util/status";
import { getMissAVTrending } from "./util/missav";

import { View as SystemSmallView } from "./widget/systemSmall";

const list = [
  "现在打",
  "不打",
  "早上打",
  "不打",
  "中午打",
  "不打",
  "晚上打",
  "不打",
];

(async () => {
  const status = getStatus();

  const result = status ? 0 : Math.floor(Math.random() * 8);

  let url = "";
  if (!status && result === 0) url = await getMissAVTrending();

  switch (Widget.family) {
    case "systemSmall":
      Widget.present(
        <SystemSmallView
          list={list}
          url={url}
          result={result}
          status={status}
        />
      );
      break;
    default:
      throw new Error("Unsupported widget size");
  }
})().catch((e) => {
  Widget.present(<Text>{String(e)}</Text>);
});
