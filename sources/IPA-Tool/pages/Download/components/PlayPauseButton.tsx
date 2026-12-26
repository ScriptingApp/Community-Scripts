import { Button, Image, ZStack } from "scripting";
import type { MergedItem } from "../hooks/useDownloadItems";
import { getAppState } from "../../../hooks/useAppsState";
import { canStartDownloadItem, downloadManager, toggleDownloadItems } from "../../../services/downloadService";
import { makeAppIconAccentColor } from "../../../components/AppIconStyle";
import { WaitingRotation } from "../../../components/WaitingRotation";
import { makeDownloadActionBackground } from "./DownloadActionBackground";
import InstallButton from "./InstallButton";
import { tr } from "../../../localization";

const actionFrame = { width: 44, height: 44 };

export default function PlayPauseButton({ item, dominantColors, onInstall, systemPauseLabel }: {
  item: MergedItem;
  dominantColors?: RGBAColor[];
  onInstall: (item: MergedItem) => void;
  systemPauseLabel: string;
}) {
  const { status, taskKey, installMode } = item;
  if (status === "completed") {
    return <InstallButton dominantColors={dominantColors} action={() => onInstall(item)} />;
  }
  if (item.source === "file") return null;

  const installing = status === "installing";
  const systemPaused = status === "systemPaused";
  const fetching = status === "fetching";
  const queued = status === "queued";
  const failed = status === "failed" || status === "interrupted";
  const restart = !queued && canStartDownloadItem(item);
  const systemName = installing ? "hourglass" : queued ? "clock.fill"
    : failed ? "arrow.clockwise" : restart ? "play.fill" : installMode === "stream" ? "pause.fill" : "stop.fill";
  const label = installing ? tr("正在安装") : systemPaused ? systemPauseLabel
    : queued ? tr("取消排队") : fetching ? tr("取消")
    : failed ? tr("重试") : restart ? tr("继续") : installMode === "stream" ? tr("暂停") : tr("取消下载任务");
  const tint = makeAppIconAccentColor(dominantColors, 1, "systemBlue");
  const iconTransition = Transition.opacity();
  return (
    <Button buttonStyle="borderless" disabled={installing || systemPaused} accessibilityLabel={label} action={() => {
      if (installing || systemPaused || getAppState(taskKey).status !== status) return;
      HapticFeedback.mediumImpact();
      if (fetching) downloadManager.findTaskById(taskKey)?.cancel();
      else toggleDownloadItems([item], restart ? "start" : "pause");
    }}>
      <ZStack frame={actionFrame} background={makeDownloadActionBackground(actionFrame.height, dominantColors)} accessibilityHidden
        animation={{ animation: Animation.smooth({ duration: 0.2 }), value: fetching ? "fetching" : systemName }}>
        {fetching ? (
          <WaitingRotation key="waiting" transition={iconTransition}>
            <Image systemName="arrow.triangle.2.circlepath" font={16} renderingMode="template" foregroundStyle={tint} />
          </WaitingRotation>
        ) : (
          <Image key="status" systemName={systemName} font={16} contentTransition="symbolEffect"
            transition={iconTransition} foregroundStyle={queued ? "systemOrange" : tint} />
        )}
      </ZStack>
    </Button>
  );
}
