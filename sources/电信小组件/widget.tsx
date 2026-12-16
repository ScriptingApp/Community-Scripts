import { Button, Text, Widget } from "scripting";
import { telecom } from "./util/telecom";
import { ReloadIntent } from "./app_intents";

import { View as AccessoryCircular } from "./widget/circular";
import { View as SystemSmall } from "./widget/small";

(async () => {
  switch (Widget.family) {
    case "accessoryCircular": {
      const { responseData } = await telecom.fetch_data();
      return Widget.present(
        <Button intent={ReloadIntent(undefined)} buttonStyle={"plain"}>
          <AccessoryCircular data={responseData} />
        </Button>,
      );
    }
    case "systemSmall": {
      const { responseData } = await telecom.fetch_data();
      return Widget.present(
        <Button intent={ReloadIntent(undefined)} buttonStyle={"plain"}>
          <SystemSmall data={responseData} />
        </Button>,
      );
    }
    case "systemMedium": {
      const { responseData } = await telecom.fetch_data();
      return Widget.present(
        <Button intent={ReloadIntent(undefined)} buttonStyle={"plain"}>
          <SystemSmall data={responseData} />
        </Button>,
      );
    }
    default:
      throw new Error("未适配的 Widget 尺寸");
  }
})().catch((e) => Widget.present(<Text>{String(e)}</Text>));
