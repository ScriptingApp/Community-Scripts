import { HStack, Spacer, useMemo } from "scripting";
import type { MergedItem } from "../hooks/useDownloadItems";
import { AppConfig } from "../../../constants/AppConfig";
import { useCachedAppIcon } from "../../../hooks";
import AppIcon from "./AppIcon";
import DownloadingInfo from "./DownloadingInfo";
import CompletedInfo from "./CompletedInfo";
import PlayPauseButton from "./PlayPauseButton";
import TestFlightDeviceIcons from "./TestFlightDeviceIcons";

export default function DownloadRow({ item, onInstall }: {
  item: MergedItem;
  onInstall: (item: MergedItem) => void;
}) {
  const isCompleted = item.status === "completed";
  const appIconAccent = AppConfig.appearance.appIconAccent;
  const iconUrl = item.icon?.startsWith("http") ? item.icon : null;
  const appIcon = useCachedAppIcon(iconUrl);
  const accentColors = appIconAccent ? appIcon.dominantColors : [];
  const accentColorKey = accentColors.map(color => color.hex).join(",");

  return useMemo(
    () => (
      <HStack
        key={item.id}
        padding={true}
        spacing={16}
        background={appIconAccent ? appIcon.background : undefined}
        overlay={!isCompleted && item.tf && item.tfEnvironment?.some(device => device !== "default") ? {
          alignment: "bottomTrailing",
          content: <HStack padding={{ trailing: 16, bottom: 4 }} allowsHitTesting={false}>
            <TestFlightDeviceIcons devices={item.tfEnvironment} />
          </HStack>,
        } : undefined}
      >
        <AppIcon icon={item.icon} appIcon={appIcon} tf={item.tf} />
        <Spacer />
        {isCompleted ? (
          <CompletedInfo item={item} />
        ) : (
          <DownloadingInfo item={item} dominantColors={accentColors} />
        )}
        <Spacer />
        <PlayPauseButton item={item} dominantColors={accentColors} onInstall={onInstall} />
      </HStack>
    ),
    [
      item,
      onInstall,
      appIconAccent,
      appIcon.image,
      appIcon.background,
      accentColorKey,
    ]
  );
}
