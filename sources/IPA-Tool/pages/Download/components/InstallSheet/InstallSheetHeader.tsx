import { HStack, Text, VStack, ZStack } from "scripting";
import type { CachedAppIcon } from "../../../../hooks";
import { formatSize } from "../../../../utils";
import type { MergedItem } from "../../hooks/useDownloadItems";
import AppIcon from "../AppIcon";
import { tr } from "../../../../localization"

export type InstallSheetApp = Pick<MergedItem, "name" | "icon" | "displayVersion" | "size">;

const iconHalfHeight = 30;
const completionScale = 1.25;

export default function InstallSheetHeader({ item, appIcon, complete, width, centerY }: {
  item: InstallSheetApp;
  appIcon: CachedAppIcon;
  complete: boolean;
  width: number;
  centerY: number;
}) {
  const alignment = complete ? "center" : "leading";
  const details = [item.displayVersion && tr("版本 {0}", item.displayVersion), `IPA ${formatSize(item.size)}`]
    .filter(Boolean).join(" · ");
  return (
    <ZStack
      frame={{ width, alignment }}
      padding={{
        top: complete ? Math.max(0, centerY - iconHalfHeight) : 0,
        bottom: complete ? iconHalfHeight * (completionScale - 1) : 0,
      }}
      animation={{ animation: Animation.smooth({ duration: 0.76 }), value: complete }}
    >
      <HStack
        spacing={12}
        frame={{ maxWidth: Math.min(width / completionScale, 360), alignment }}
        scaleEffect={complete ? completionScale : 1}
      >
        <ZStack accessibilityHidden={true}>
          <AppIcon icon={item.icon} appIcon={appIcon} />
        </ZStack>
        <VStack alignment="leading" spacing={4}>
          <Text font="headline" foregroundStyle="label" lineLimit={1} accessibilityAddTraits={["isHeader"]}>{item.name}</Text>
          <Text font="caption" foregroundStyle="secondaryLabel">{details}</Text>
        </VStack>
      </HStack>
    </ZStack>
  );
}
