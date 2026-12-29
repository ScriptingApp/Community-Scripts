import { Button, HStack, Spacer, Text, useMemo, VStack, type CommonViewProps } from "scripting";
import type { MergedItem } from "../hooks/useDownloadItems";
import { AppConfig } from "../../../constants/AppConfig";
import { AppIconAccentBackground } from "../../../components/AppIconStyle";
import { swipeActionButtonStyle } from "../../../components/SwipeActionStyle";
import { getProgress } from "../../../hooks/useAppsState";
import { useCachedAppIconColors } from "../../../hooks/useCachedAppIcon";
import { tr } from "../../../localization";
import { formatSize } from "../../../utils/formatSize";
import AppIcon, { getDownloadIconUrl } from "./AppIcon";
import DownloadProgress from "./DownloadProgressBar";
import PlayPauseButton from "./PlayPauseButton";
import TestFlightDeviceIcons from "./TestFlightDeviceIcons";
import { passiveGlassCardStyleProps } from "../../../components/GlassCardStyle";

const cardHeight = 104;
const cardFrame = { ...passiveGlassCardStyleProps.frame, minHeight: cardHeight, maxHeight: cardHeight };
const detailStyle = { font: "footnote", foregroundStyle: "secondaryLabel", lineLimit: 1, truncationMode: "tail" } as const;

export default function DownloadRow({ item, labels, insets, onInstall, onDelete, onDecrypt, onExport, shouldRefreshProgress }: {
  item: MergedItem;
  labels: { delete: string; decrypt: string; exportIPA: string; systemPaused: string };
  insets?: CommonViewProps["listRowInsets"];
  onInstall: (item: MergedItem) => void;
  onDelete: (items: MergedItem[]) => Promise<void>;
  onDecrypt: (item: MergedItem) => Promise<void>;
  onExport: (item: MergedItem) => Promise<void>;
  shouldRefreshProgress: () => boolean;
}) {
  const isCompleted = item.status === "completed";
  const colors = useCachedAppIconColors(AppConfig.appearance.appIconAccent ? getDownloadIconUrl(item.icon) : undefined);
  return useMemo(() => {
    const version = item.displayVersion && `v${item.displayVersion}${item.buildNumber ? ` (${item.buildNumber})` : ""}`;
    const devices = item.tf && !item.tfEnvironment?.includes("default") ? item.tfEnvironment : undefined;
    const size = isCompleted ? formatSize(item.size || getProgress(item.taskKey).total) : "";
    const accent = colors.length ? <AppIconAccentBackground colors={colors} showsOutline={false} /> : undefined;
    return (
      <VStack
        {...passiveGlassCardStyleProps}
        frame={cardFrame}
        background={isCompleted ? accent : undefined}
        tag={item.id}
        listRowInsets={insets}
        listRowBackground={<></>}
        listRowSeparator="hidden"
        trailingSwipeActions={{ actions: [
          <Button {...swipeActionButtonStyle} key="delete" systemImage="trash" tint="red"
            accessibilityLabel={labels.delete} action={() => onDelete([item])} />,
          ...(isCompleted ? [
            <Button {...swipeActionButtonStyle} key="decrypt" systemImage="lock.open" tint="systemIndigo"
              accessibilityLabel={labels.decrypt} action={() => onDecrypt(item)} />,
            <Button {...swipeActionButtonStyle} key="export" systemImage="square.and.arrow.up"
              tint={{ light: "rgba(0,0,0,0.04)", dark: "rgba(255,255,255,0.18)" }}
              accessibilityLabel={labels.exportIPA} action={() => onExport(item)} />,
          ] : []),
        ] }}
      >
        <HStack padding={true} spacing={12} background={isCompleted ? undefined : accent}>
          <AppIcon icon={item.icon} tf={item.tf} />
          <VStack alignment="leading" spacing={4} frame={{ maxWidth: "infinity", alignment: "leading" }}>
            <HStack spacing={4}>
              <Text font="body" lineLimit={1} truncationMode="tail">{item.name}</Text>
              {version ? <Text {...detailStyle}>{version}</Text> : null}
              <Spacer />
            </HStack>
            {!isCompleted ? (
              <DownloadProgress id={item.taskKey} status={item.status} installMode={item.installMode}
                systemPauseLabel={labels.systemPaused}
                errorMessage={item.errorMessage} dominantColors={colors} shouldRefreshProgress={shouldRefreshProgress} />
            ) : devices?.length ? (
              <HStack spacing={6}>
                <TestFlightDeviceIcons devices={devices} />
                <Text {...detailStyle}>{size}</Text>
              </HStack>
            ) : <Text {...detailStyle}>{`${tr("安装包")} ${size}`}</Text>}
            {item.accountEmail ? <Text {...detailStyle}>{tr("账号")}{item.accountEmail}</Text> : null}
          </VStack>
          <PlayPauseButton item={item} dominantColors={colors} onInstall={onInstall} systemPauseLabel={labels.systemPaused} />
        </HStack>
      </VStack>
    );
  }, [item, labels, insets, onInstall, onDelete, onDecrypt, onExport, colors, isCompleted, shouldRefreshProgress]);
}
