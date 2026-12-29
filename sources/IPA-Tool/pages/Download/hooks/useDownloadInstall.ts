import { AbortController, useCallback, useMemo, useRef } from "scripting";
import { ensureDevicePairing } from "../../../components/DevicePairing/pairingPrompt";
import type { UseLoginToastReturn } from "../../../hooks/useLoginToast";
import { tr } from "../../../localization";
import { displayError } from "../../../localization/feedback";
import { installApp } from "../../../services/install";
import { appFileStamp, notifyAppsFilesChanged } from "../../../utils/appsFilesStore";
import { createInstallPresentation } from "../components/InstallSheet/Presenter";
import type { MergedItem } from "./useDownloadItems";
import type { RSDInstallRequest } from "./useRSDInstall";

export const useDownloadInstall = (showToast: UseLoginToastReturn["showToast"]) => {
  const installing = useRef(false);
  const installPresentation = useMemo(createInstallPresentation, []);
  const checkTFPackage = useCallback((item: MergedItem) => {
    if (!item.tf || (item.fileStamp && item.fileStamp === appFileStamp(item.path))) return true;
    showToast("error", tr("IPA 文件已变化，请刷新下载列表"));
    notifyAppsFilesChanged();
    return false;
  }, [showToast]);
  const onInstall = useCallback((item: MergedItem) => {
    if (installing.current || !checkTFPackage(item) || !ensureDevicePairing()) return;
    installing.current = true;
    const controller = new AbortController();
    void installApp(item, controller.signal, run => new Promise<void>(resolve => {
      const request: RSDInstallRequest = {
        run,
        signal: controller.signal,
        close: () => {
          if (controller.signal.aborted) return;
          controller.abort();
          installPresentation.dispatchState({ item, request, presented: false });
          resolve();
        },
      };
      installPresentation.dispatchState({ item, request, presented: true });
    })).catch(error => {
      if (controller.signal.aborted) return;
      console.error(tr("安装：启动失败"), error);
      showToast("error", displayError(error, "安装失败，请重试"));
    }).finally(() => {
      installPresentation.dispatchState(null);
      installing.current = false;
    });
  }, [checkTFPackage, installPresentation, showToast]);

  return { checkTFPackage, onInstall, installPresentation };
};
