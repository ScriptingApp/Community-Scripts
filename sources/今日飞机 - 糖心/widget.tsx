import { fetch, Widget, Text } from "scripting";
import { getStatus } from "./util/status";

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

  let result = status ? 0 : Math.floor(Math.random() * list.length);

  let url = "";
  if (!status && result === 0) {
    const res = await fetch("https://scirpting.quantumultx.me");
    const resObj = await res.json();
    if (resObj.status === "success") {
      url = resObj?.data?.play_url || "";
    } else {
      result = Math.floor(Math.random() * (list.length - 1)) + 1;
    }
  }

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
