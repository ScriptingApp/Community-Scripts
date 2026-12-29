import {
  NavigationStack,
  ForEach,
  List,
  ScrollViewReader,
  type ScrollViewProxy,
  type ScrollPhase,
  Section,
  Script,
  useCallback,
  useMemo,
  useEffect,
  useRef,
  ZStack,
} from "scripting";
import { PageBackground } from "../../components/PageBackground";
import DownloadRow from "./components/DownloadRow";
import { DownloadStatsHeader } from "./components/DownloadStatsHeader";
import { useDownloadItems } from "./hooks/useDownloadItems";
import { useLoginToast } from "../../hooks/useLoginToast";
import { onDownloadShowToast } from "./store/toast";
import { downloadFocus } from "./store/focus";
import EmptyState from "../../components/EmptyState";
import InstallSheetPresenter from "./components/InstallSheet/Presenter";
import { useDownloadInstall } from "./hooks/useDownloadInstall";
import { useDownloadToolbar } from "./hooks/useDownloadToolbar";
import type { MergedItem } from "./hooks/useDownloadItems";
import { tr, type AppLanguage } from "../../localization"
import { displayError } from "../../localization/feedback"

const phoneRowInsets = { top: 15, leading: 16, bottom: 0, trailing: 16 }

export default function DownloadView({ language }: { language?: AppLanguage } = {}) {
  const usesPhoneLayout = Device.isiPhone && !Device.isiOSAppOnMac;
  const { toastConfig, showToast } = useLoginToast();
  const downloads = useDownloadItems();
  const { items, isEmpty } = downloads;
  const { editMode, selectedIds, deleteItems, toolbar } = useDownloadToolbar(downloads, language);
  const [{ target }, setDownloadFocus] = downloadFocus();
  const scroll = useRef<ScrollViewProxy | null>(null);
  const scrolling = useRef(false);
  const onScrollPhaseChange = useCallback((_previous: ScrollPhase, phase: ScrollPhase) => {
    scrolling.current = phase !== "idle";
  }, []);
  const shouldRefreshProgress = useCallback(() => !scrolling.current, []);
  const focusedId = target ? items.value.find(item => item.id === target ||
    (item.status === "completed" && item.path === target))?.id : undefined;
  useEffect(() => {
    if (!focusedId) return;
    const timeout = setTimeout(() => {
      if (!scroll.current) return;
      scroll.current.scrollTo(focusedId, "center");
      setDownloadFocus("");
    }, 0);
    return () => clearTimeout(timeout);
  }, [focusedId]);
  const { checkTFPackage, onInstall, installPresentation } = useDownloadInstall(showToast);

  const openDecrypt = useCallback(async (item: MergedItem) => {
    if (!checkTFPackage(item)) return;
    const path = item.path;
    try {
      if (!FileManager.existsSync(path)) {
        showToast("error", tr("IPA 文件不存在，请刷新下载列表"));
        return;
      }
      const result = await ScriptSession.call<{ opened: boolean } | null>({
        name: "FairDecrypt",
        message: { command: "open", ipa: path },
      });
      if (!result?.opened) showToast("error", tr("无法打开解密详情，请重试"));
    } catch (error) {
      const code = (error as { code?: unknown } | null)?.code;
      if (code === "SCRIPT_SESSION_SCRIPT_NOT_FOUND") {
        const url = Script.createImportScriptsURLScheme([
          "https://raw.githubusercontent.com/Yswag/Scripting/refs/heads/dist/FairDecrypt.scripting",
        ]);
        const opened = await Safari.openURL(url).catch(() => false);
        if (!opened) showToast("error", tr("无法打开 FairDecrypt 安装链接，请重试"));
        return;
      }
      showToast("error", displayError(error, "无法打开解密详情，请重试"));
    }
  }, [checkTFPackage, showToast]);

  const exportIPA = useCallback(async (item: MergedItem) => {
    if (!checkTFPackage(item)) return;
    const path = item.path;
    try {
      if (!FileManager.existsSync(path)) {
        showToast("error", tr("IPA 文件不存在，请刷新下载列表"));
        return;
      }
      await ShareSheet.present([path]);
    } catch (error) {
      console.error(tr("导出失败，请重试"), error);
      showToast("error", displayError(error, "导出失败，请重试"));
    }
  }, [checkTFPackage, showToast]);

  onDownloadShowToast.run = showToast;
  const listReader = useMemo(() => {
    const labels = { delete: tr("删除"), decrypt: tr("打开解密详情"), exportIPA: tr("导出 IPA"),
      systemPaused: tr("请在主屏幕继续") };
    const list = (
      <List selection={selectedIds} environments={{ editMode }} listStyle="plain"
        scrollContentBackground="hidden" listRowSpacing={usesPhoneLayout ? 0 : -15} listRowSeparator="hidden"
        onScrollPhaseChange={onScrollPhaseChange}>
        <Section hidden={isEmpty} header={<DownloadStatsHeader items={items} language={language} />}>
          <ForEach data={items} builder={item => (
            <DownloadRow key={item.id} item={item} labels={labels} insets={usesPhoneLayout ? phoneRowInsets : undefined}
              onInstall={onInstall} onDelete={deleteItems} onDecrypt={openDecrypt} onExport={exportIPA}
              shouldRefreshProgress={shouldRefreshProgress} />
          )} />
        </Section>
      </List>
    );
    return (
      <ScrollViewReader>
        {proxy => {
          scroll.current = proxy;
          return list;
        }}
      </ScrollViewReader>
    );
  }, [items, isEmpty, language, usesPhoneLayout, selectedIds, editMode, onInstall, deleteItems, openDecrypt, exportIPA,
    onScrollPhaseChange, shouldRefreshProgress]);

  return useMemo(() => (
    <NavigationStack>
      <ZStack navigationTitle={tr("APP下载管理")}
        overlay={isEmpty ? <EmptyState systemImage="arrow.down.circle" title={tr("下载的 App 会显示在这里")} /> : undefined}
        toolbar={toolbar}
        toast={toastConfig}>
        <PageBackground />
        {listReader}
        <InstallSheetPresenter presentation={installPresentation} />
      </ZStack>
    </NavigationStack>
  ), [language, isEmpty, toolbar, toastConfig, listReader, installPresentation]);
}
