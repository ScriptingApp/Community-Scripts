import { Text, Widget } from "scripting";
import { View as AccessoryCircular } from "./widget/circular";

(async () => {
  if (Widget.family === "accessoryCircular") {
    Widget.present(
      <AccessoryCircular />
    );
  } else {
    throw new Error("未适配的 Widget 尺寸");
  }
})().catch((e) => Widget.present(<Text>{String(e)}</Text>));
