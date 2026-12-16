import type { AbortSignal } from "scripting";
import { AppConfig, defaultConfig } from "../../constants/AppConfig";
import { withRSDInstallation, type RunRSDInstallation } from "./deviceInstall";
import { tr } from "../../localization"

export { onNativeInstallComplete } from "./events";
export type { InstallProgress, RunRSDInstallation } from "./deviceInstall";

type InstallItem = {
  name: string;
  bundleId: string;
  displayVersion: string;
  fileName: string;
  path: string;
};

function openManifest(item: InstallItem) {
  const meta = encodeURIComponent(
    `name=${item.name}&bundleId=${item.bundleId}&displayVersion=${item.displayVersion}&fileName=${item.fileName}`
  );
  const plistServer =
    AppConfig.install.plistServer?.trim() || defaultConfig.install.plistServer;
  return Safari.openURL(
    `itms-services://?action=download-manifest&url=${plistServer}?${meta}`
  );
}

export async function installApp(
  item: InstallItem,
  signal: AbortSignal,
  presentNative: (run: RunRSDInstallation) => Promise<void>,
): Promise<void> {
  if (AppConfig.install.method === "loopback" &&
      await withRSDInstallation(item.path, signal, presentNative)) return;
  signal.throwIfAborted();
  if (!(await openManifest(item))) console.warn(tr("安装：无法打开 itms-services"), item.fileName);
}
