import { VStack, HStack, Text, Image, Gauge, Spacer, Divider } from "scripting";
import { formatBytes } from "../util/format";

export function View({ api, title }: { api: any; title?: string }) {
  const totalData = formatBytes(api.total);
  const leftData = formatBytes(api.total - api.upload - api.download);
  // const usedData = formatBytes(api.upload + api.download);
  const uploadData = formatBytes(api.upload);
  const downloadData = formatBytes(api.download);

  const font = 14;
  const widgetTitle = title || api.title || "Airport";
  return (
    <VStack padding>
      <Text font={24} bold={true}>
        {widgetTitle}
      </Text>
      <Spacer />
      <HStack>
        <Text font={font} bold={true}>
          {"Left"}
        </Text>
        <Spacer />
        <Text font={font} bold={true}>
          {leftData.value + leftData.unit}
        </Text>
      </HStack>
      <HStack padding={{ bottom: -4 }}>
        <Text font={font} bold={true}>
          {"Total"}
        </Text>
        <Spacer />
        <Text font={font} bold={true}>
          {totalData.value + totalData.unit}
        </Text>
      </HStack>
      <Divider />
      <HStack>
        <Text font={font} bold={true}>
          {"Status"}
        </Text>
        <Spacer />
        <Text font={font} bold={true}>
          {"I/O"}
        </Text>
      </HStack>
      <Gauge
        padding={{ top: -5 }}
        gaugeStyle="accessoryLinear"
        label={<Text>{"Hello"}</Text>}
        value={api.download}
        max={api.upload + api.download}
      />
      <HStack>
        <Image systemName="arrow.down.circle.fill" imageScale={"small"} />
        <Text font={font} bold={true} padding={{ leading: -4 }}>
          {downloadData.value.toFixed(0) + downloadData.unit}
        </Text>
        <Spacer />
        <Image systemName="arrow.up.circle.fill" imageScale={"small"} />
        <Text font={font} bold={true} padding={{ leading: -4 }}>
          {uploadData.value.toFixed(0) + uploadData.unit}
        </Text>
      </HStack>
    </VStack>
  );
}
