import {
  Button,
  Circle,
  Image,
  ZStack,
} from "scripting";
import type { MergedItem } from "../hooks/useDownloadItems";
import { useAppsHook } from "../../../hooks/useAppsState";
import {
  cancelQueuedTask,
  downloadManager,
  startDownload,
} from "../../../services/downloadService";
import { makeAppIconAccentColor } from "../../../components/AppIconStyle";
import { WaitingRotation } from "../../../components/WaitingRotation";
import InstallButton from "./InstallButton";
import { tr } from "../../../localization";

export default function PlayPauseButton({ item, dominantColors, onInstall }: {
  item: MergedItem;
  dominantColors?: RGBAColor[];
  onInstall: (item: MergedItem) => void;
}) {
  if (item.status === "completed") {
    return <InstallButton dominantColors={dominantColors} action={() => onInstall(item)} />;
  }

  const isInstalling = item.status === "installing";
  const isFetching = item.status === "fetching";
  const stream = item.installMode === "stream";
  const isQueued = item.status === "queued";
  const isFailed = item.status === "failed" || item.status === "interrupted";
  const isIdle = /queued|cancelled|failed|interrupted|paused/.test(item.status);
  const task =
    item.source === "task" ? useAppsHook.getState()?.[item.taskKey] : undefined;

  let systemName: string;
  if (isInstalling) systemName = "hourglass";
  else if (isQueued) systemName = "clock.fill";
  else if (isFailed) systemName = "arrow.clockwise";
  else if (isIdle) systemName = "play.fill";
  else systemName = stream ? "pause.fill" : "stop.fill";

  const normalTint = makeAppIconAccentColor(dominantColors, 1, "systemBlue");
  const normalTintFill = makeAppIconAccentColor(dominantColors, 0.1, "rgba(0,122,255,0.1)");
  const normalTintStroke = makeAppIconAccentColor(dominantColors, 0.15, "rgba(0,122,255,0.15)");
  const normalTintSecondary = makeAppIconAccentColor(dominantColors, 0.25, "rgba(0,122,255,0.25)");
  const iconTransition = Transition.opacity();

  return (
    <Button
      buttonStyle="borderless"
      disabled={isInstalling || (stream && isFetching)}
      accessibilityLabel={stream
        ? isInstalling ? tr("正在安装") : isFetching ? tr("正在准备下载") : isQueued ? tr("取消排队")
          : isFailed ? tr("重试") : isIdle ? tr("继续") : tr("暂停")
        : undefined}
      action={() => {
        if (isQueued) {
          HapticFeedback.mediumImpact();
          cancelQueuedTask(item.taskKey);
        } else if (isIdle && task?.down) {
          HapticFeedback.mediumImpact();
          startDownload(item.taskKey, task.down);
        } else if (/fetching|downloading/.test(item.status)) {
          HapticFeedback.mediumImpact();
          downloadManager.findTaskById(item.taskKey)?.cancel();
        }
      }}
    >
      <ZStack
        frame={{ width: 44, height: 44 }}
        shadow={{ color: "rgba(0,0,0,0.15)", radius: 6, y: 2 }}
        animation={{ animation: Animation.smooth({ duration: 0.2 }), value: isFetching ? "fetching" : systemName }}
      >
        <Circle
          fill={normalTintFill}
          frame={{ width: 44, height: 44 }}
        />
        <Circle
          stroke={{
            shapeStyle: normalTintStroke,
            strokeStyle: { lineWidth: 0.5 },
          }}
          frame={{ width: 40, height: 40 }}
        />
        {isFetching ? (
          <WaitingRotation key="waiting" transition={iconTransition}>
            <Image systemName="arrow.triangle.2.circlepath" renderingMode="template"
              foregroundStyle={normalTint} scaleEffect={1.15} />
          </WaitingRotation>
        ) : (
          <Image
            key="status"
            systemName={systemName}
            renderingMode="original"
            contentTransition="symbolEffect"
            transition={iconTransition}
            foregroundStyle={
              isQueued
                ? { primary: "systemOrange", secondary: "rgba(255,149,0,0.25)" }
                : { primary: normalTint, secondary: normalTintSecondary }
            }
            scaleEffect={1.2}
            symbolEffect={{ effect: "bounce", value: item.status }}
            opacity={0.8}
          />
        )}
      </ZStack>
    </Button>
  );
}
