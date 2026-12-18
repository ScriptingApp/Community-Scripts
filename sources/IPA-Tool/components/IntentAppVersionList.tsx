import { Intent, Script } from "scripting";
import { AppVersionList } from "./AppVersionList";
import { AnimText } from "./AnimText"
import { PLATFORM, type Store } from "../constants/Platform";
import { tr } from "../localization"
import type { StoreDownloadRequest } from "../services/api/storeDownload";

export const IntentAppVersionList = () => {
  const url = String(Intent.urlsParameter?.[0]);
  if (!url.match(/https:\/\/apps\.apple\.com\/[a-zA-Z]{2,3}\/app\//)) {
    return <AnimText foregroundStyle="systemRed">{tr("网址无效")}</AnimText>;
  }

  const country = decodeURIComponent(url).split("/")[3].toUpperCase();
  const store: Store = { platform: PLATFORM.IOS, country };

  const [name, id] = decodeURIComponent(url)
    .replace("id", "")
    .split("?")[0]
    .split("/")
    .slice(-2);

  const openVersion = (request: StoreDownloadRequest) => {
    const openUrl = Script.createRunSingleURLScheme("IPA-Tool", { urls: JSON.stringify(request) });
    Safari.openURL(openUrl);
  };

  return (
    <AppVersionList
      id={id}
      name={name}
      store={store}
      callback={(_, [internalVersion]) => openVersion({ id, name, internalVersion, store })}
      onRequestVersion={openVersion}
    />
  );
};

