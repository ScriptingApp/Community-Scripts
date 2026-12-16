import { Button, Widget } from "scripting";
import { ReloadIntent } from "./app_intents";
import { api } from "./class/api";
import { View as Small } from "./widget/small";

(async () => {
  if (!api.team || !api.token) throw new Error("请填写团队名称和令牌");
  await api.getUsage();

  Widget.present(
    <Button intent={ReloadIntent(undefined)} buttonStyle={"plain"}>
      <WidgetView />
    </Button>,
  );
})().catch(async (e) => {
  const { Text } = await import("scripting");
  Widget.present(<Text>{String(e)}</Text>);
});

function WidgetView() {
  switch (Widget.family) {
    case "systemSmall":
      return <Small />;
    default:
      throw new Error("未适配的 Widget 尺寸");
  }
}
