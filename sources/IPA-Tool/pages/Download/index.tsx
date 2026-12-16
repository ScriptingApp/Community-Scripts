import {
  NavigationStack,
  ScrollViewReader,
  type ScrollViewProxy,
  Section,
  Button,
  Script,
  AbortController,
  useCallback,
  useMemo,
  useEffect,
  useRef,
  useState,
} from "scripting";
import {
  EditableGlassList,
  useEditableGlassList,
  PageBackground,
} from "../../components/EditableGlassListPipeline";
import DownloadRow from "./components/DownloadRow";
import { DownloadToolbar } from "./components/DownloadToolbar";
import { removeDownloadItems } from "../../services/downloadService";
import { DownloadStatsHeader } from "./components/DownloadStatsHeader";
import { useDownloadItems } from "./hooks/useDownloadItems";
import { setDownloadOrder } from "../../hooks/useAppsState";
import { useLoginToast } from "../../hooks/useLoginToast";
import { onDownloadShowToast } from "./store/toast";
import { downloadFocus } from "./store/focus";
import EmptyState from "../../components/EmptyState";
import { installApp } from "../../services/install";
import InstallSheet from "./components/InstallSheet/index";
import type { RSDInstallRequest } from "./hooks/useRSDInstall";
import type { MergedItem } from "./hooks/useDownloadItems";
import { tr, type AppLanguage } from "../../localization"
import { displayError } from "../../localization/feedback"

const phoneRowInsets = { top: 15, leading: 16, bottom: 0, trailing: 16 }

/**
 * 下载页数据流警告：不要在删除逻辑里直接修改列表 items。
 *
 * items 只是 EditableGlassList 的展示/动画载体，真正的数据源是：
 * - 下载任务 / app 状态
 * - 本地 IPA 文件状态
 *
 * 正确链路：删除动作 -> useAppsState / 下载页唯一派生状态更新
 * -> useDownloadItems 重算并同步 items。
 * 如果删除时直接 context.data.update/filter items，会和源状态同步形成“双写”，
 * 导致列表删除动画和派生数据刷新动画互相打架，表现为上下异常跳动。
 *
 * 这里不允许自写源状态流，更不要为了“立刻从页面消失”去手动删 items。
 * 下载任务源操作已经收敛在 useAppsState（由 downloadService 调用），本地文件扫描只作为异步数据源进入 items。
 * 下载页入口只负责确认用户意图并调用共享删除能力，避免这里变成屎山。
 */
export default function DownloadV2View({ language }: { language?: AppLanguage } = {}) {
  const { toastConfig, showToast } = useLoginToast();
  const { items, isEmpty, removeDerivedAppFiles } = useDownloadItems();
  const [{ target }, setDownloadFocus] = downloadFocus();
  const scroll = useRef<ScrollViewProxy | null>(null);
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
  const installing = useRef(false);
  const [activeInstall, setActiveInstall] = useState<{
    item: MergedItem;
    request: RSDInstallRequest;
    presented: boolean;
  } | null>(null);
  const onInstall = useCallback((item: MergedItem) => {
    if (installing.current) return;
    installing.current = true;
    const controller = new AbortController();
    void installApp(item, controller.signal, run => new Promise<void>(resolve => {
      const request: RSDInstallRequest = {
        run,
        close: () => {
          if (controller.signal.aborted) return;
          controller.abort();
          setActiveInstall({ item, request, presented: false });
          resolve();
        },
      };
      setActiveInstall({ item, request, presented: true });
    })).catch(error => {
      console.error(tr("安装：启动失败"), error);
      if (!controller.signal.aborted) showToast("error", displayError(error, "安装失败，请重试"));
    }).finally(() => {
      setActiveInstall(null);
      installing.current = false;
    });
  }, [showToast]);

  const openDecrypt = async (path: string) => {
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
  };

  const api = useEditableGlassList(items, {
    async onDelete(itemsToDelete) {
      const index = await Dialog.actionSheet({
        title: itemsToDelete.length > 1 ? tr("批量删除") : tr("确认删除"),
        message:
          itemsToDelete.length > 1
            ? tr("确定删除 {0} 项吗？删除后无法恢复。", itemsToDelete.length)
            : tr("删除后无法恢复，是否继续？"),
        cancelButton: false,
        actions: [{ label: tr("取消") }, { label: tr("删除"), destructive: true }],
      });
      if (index !== 1) return;

      return () => removeDownloadItems(itemsToDelete, removeDerivedAppFiles);
    },
    onMove(context) {
      setDownloadOrder(
        context.items
          .filter(item => item.source === "task")
          .map(item => item.taskKey)
      );
    },
    trailingSwipeActions: {
      actions: ({ item }) => item.status === "completed" ? [
        <Button
          key="decrypt"
          title=""
          accessibilityLabel={tr("打开解密详情")}
          tint="systemIndigo"
          systemImage="lock.open"
          action={() => openDecrypt(item.path)}
        />,
        <Button
          key="export"
          title=""
          accessibilityLabel={tr("导出 IPA")}
          tint={{ light: "rgba(0,0,0,0.04)", dark: "rgba(255,255,255,0.18)" }}
          systemImage="square.and.arrow.up"
          action={async () => {
            try {
              if (!FileManager.existsSync(item.path)) {
                showToast("error", tr("IPA 文件不存在，请刷新下载列表"));
                return;
              }
              await ShareSheet.present([item.path]);
            } catch (error) {
              console.error(tr("导出失败，请重试"), error);
              showToast("error", displayError(error, "导出失败，请重试"));
            }
          }}
        />,
      ] : undefined,
    },
  });
  const { render, editing, selection } = api;
  const toolbar = DownloadToolbar(api);
  const usesPhoneLayout = Device.isiPhone && !Device.isiOSAppOnMac;
  const editingItems = editing.active ? items.value : undefined;
  onDownloadShowToast.run = showToast;
  const rows = useMemo(() => render(item => (
    <DownloadRow key={item.id} item={item} onInstall={onInstall} />
  ), usesPhoneLayout ? { listRowInsets: phoneRowInsets } : undefined), [language, render, onInstall, usesPhoneLayout]);

  return useMemo(() => {
    const content = (
        <EditableGlassList
          items={items}
          navigationTitle={tr("APP下载管理")}
          background={<PageBackground />}
          listRowSpacing={usesPhoneLayout ? 0 : -15}
          listRowSeparator="hidden"
          enableSelection={true}
          enableEditMode={true}
          overlay={isEmpty ? <EmptyState systemImage="arrow.down.circle" title={tr("下载的 App 会显示在这里")} /> : undefined}
          toolbar={toolbar}
          toast={toastConfig}
          sheet={activeInstall ? {
            isPresented: activeInstall.presented,
            onChanged: presented => {
              if (!presented) void activeInstall.request.close();
            },
            content: <InstallSheet item={activeInstall.item} request={activeInstall.request} />,
          } : undefined}
        >
          <Section
            hidden={isEmpty}
            header={<DownloadStatsHeader items={items} />}
          >
            {rows}
          </Section>
        </EditableGlassList>
    );
    return (
      <NavigationStack>
        <ScrollViewReader>
          {proxy => {
            scroll.current = proxy;
            return content;
          }}
        </ScrollViewReader>
      </NavigationStack>
    );
    },
    [language, isEmpty, editing.active, selection.ids.length, toastConfig, activeInstall, rows, usesPhoneLayout, editingItems]
  );
}
