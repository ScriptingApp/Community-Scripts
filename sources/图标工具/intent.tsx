import { Navigation, Script, Intent } from "scripting";
import { View } from "./page/intent";

(async () => {
  if (!Intent.urlsParameter) return;
  const url = String(Intent.urlsParameter);

  // 从 URL 中提取应用 ID 和区域
  const urlMap = url.split("/");
  const appid = urlMap[urlMap.length - 1].split("?")[0].replace("id", "") || "";
  const region = urlMap[3] || "cn";

  await Navigation.present({
    element: <View appid={appid} region={region} />,
  });
})().finally(Script.exit);
