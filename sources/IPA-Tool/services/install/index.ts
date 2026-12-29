import type { AbortSignal } from "scripting";
import { AppConfig, defaultConfig } from "../../constants/AppConfig";
import { withRSDInstallation, type RunRSDInstallation } from "./deviceInstall";
import type { LocalInstallPackage } from "../rsd";
import { tr } from "../../localization";

export { onNativeInstallComplete } from "./events";
export type { InstallProgress, RunRSDInstallation } from "./deviceInstall";

type InstallItem = LocalInstallPackage & {
  name: string;
  bundleId: string;
  displayVersion: string;
  fileName: string;
};

const openManifest = (item: InstallItem) => {
  const meta = encodeURIComponent(
    `name=${item.name}&bundleId=${item.bundleId}&displayVersion=${item.displayVersion}&fileName=${item.fileName}`
  );
  const plistServer =
    AppConfig.install.plistServer?.trim() || defaultConfig.install.plistServer;
  return Safari.openURL(
    `itms-services://?action=download-manifest&url=${plistServer}?${meta}`
  );
};

export const installApp = async (
  item: InstallItem,
  signal: AbortSignal,
  presentNative: (run: RunRSDInstallation) => Promise<void>,
): Promise<void> => {
  if (AppConfig.install.method === "loopback" &&
      await withRSDInstallation(item, signal, presentNative)) return;
  signal.throwIfAborted();
  if (!(await openManifest(item))) console.warn(tr("安装：无法打开 itms-services"), item.fileName);
}
