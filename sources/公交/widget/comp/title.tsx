import { Link, HStack, VStack, Text, Spacer, Button, Image } from "scripting";
import { RefreshIntent } from "../../app_intents";
import { mapUrl } from "../../util/const";
import { formatDistance } from "../../util/format";

export function TitleView({ stationData }: { stationData: any }) {
  return (
    <Link url={mapUrl(stationData.sn)} buttonStyle={"plain"}>
      <HStack alignment={"top"}>
        <InfoView
          title={stationData.sn}
          subtitle={"距离" + formatDistance(stationData.distance)}
        />
        <Spacer />
        <RefreshButtonView />
      </HStack>
    </Link>
  );
}

export function UnsupportedTitleView() {
  return (
    <HStack alignment={"top"}>
      <InfoView title={"暂不支持"} subtitle={"当前位置"} />
      <Spacer />
      <RefreshButtonView />
    </HStack>
  );
}

function InfoView({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <VStack alignment={"leading"} lineLimit={1}>
      <Text font={"headline"} fontWeight={"medium"}>
        {title}
      </Text>
      <Text font={"caption"} foregroundStyle={"secondaryLabel"}>
        {subtitle}
      </Text>
    </VStack>
  );
}

function RefreshButtonView() {
  return (
    <Button
      intent={RefreshIntent(undefined)}
      buttonStyle={"plain"}
      foregroundStyle={"accentColor"}
      padding={{ top: 2 }}>
      <Image systemName="arrow.clockwise" />
    </Button>
  );
}
