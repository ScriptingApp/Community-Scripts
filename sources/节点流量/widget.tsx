import { Widget, Text } from "scripting";
import { View as CircularView } from "./widget/accessoryCircular";
import { View as SmallView } from "./widget/small";
import { API } from "./util/api";
import { getTitle } from "./util/storage/title";
import { getUrl } from "./util/storage/url";

(async () => {
  let view = null;
  switch (Widget.family) {
    case "accessoryCircular": {
      const api = await fetchData();
      view = <CircularView api={api} />;
      break;
    }
    case "systemSmall": {
      const api = await fetchData();
      view = <SmallView api={api} title={getTitle()} />;
      break;
    }
    default:
      throw new Error("未适配的 Widget 尺寸");
  }
  Widget.present(view);
})().catch((e) => {
  Widget.present(<Text>{String(e)}</Text>);
});

async function fetchData() {
  const api = new API(getUrl());
  await api.fetchData();
  return api;
}
