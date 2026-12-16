import { GeometryReader, ScrollView, VStack } from "scripting";
import { AppConfig } from "../../../../constants/AppConfig";
import { useCachedAppIcon } from "../../../../hooks";
import { useRSDInstall, type RSDInstallRequest, type RSDInstallState } from "../../hooks/useRSDInstall";
import InstallSheetHeader, { type InstallSheetApp } from "./InstallSheetHeader";
import InstallSheetProgress from "./InstallSheetProgress";

const topInset = 24;
const horizontalInset = 24;
const completionCaptionSpace = 14;

export function InstallSheetContent({ item, state }: {
  item: InstallSheetApp;
  state: RSDInstallState;
}) {
  const appIcon = useCachedAppIcon(item.icon?.startsWith("http") ? item.icon : null);
  const tint = (AppConfig.appearance.appIconAccent ? appIcon.accentColor : undefined) ?? "systemBlue";
  return (
    <GeometryReader presentationDetents={[220, "large"]} presentationDragIndicator="visible">
      {geometry => (
        <ScrollView>
          <VStack
            alignment="leading"
            spacing={12}
            frame={{ maxWidth: "infinity", alignment: "leading" }}
            padding={{ top: topInset, horizontal: horizontalInset, bottom: 16 }}
          >
            <InstallSheetHeader
              item={item}
              appIcon={appIcon}
              complete={state.result?.status === "complete"}
              width={Math.max(0, geometry.size.width - 2 * horizontalInset)}
              centerY={Math.max(54, geometry.size.height / 2 - topInset - completionCaptionSpace)}
            />
            <InstallSheetProgress appName={item.name} state={state} tint={tint} />
          </VStack>
        </ScrollView>
      )}
    </GeometryReader>
  );
}

export default function InstallSheet({ item, request }: {
  item: InstallSheetApp;
  request: RSDInstallRequest;
}) {
  const state = useRSDInstall(request);
  return <InstallSheetContent item={item} state={state} />;
}
