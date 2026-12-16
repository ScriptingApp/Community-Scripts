import {
  HStack,
  VStack,
  Text,
  Image,
  Path,
  Script,
  Spacer,
  Rectangle,
  ZStack,
  Divider,
  Color,
} from "scripting";
import { formatBytes } from "../util/format";

export function View({ data }: any) {
  const { balanceInfo, flowInfo, voiceInfo } = data.data;
  const { balance } = balanceInfo.indexBalanceDataInfo;
  const { used: voiceUsed, total: voiceTotal } = voiceInfo.voiceDataInfo;
  const { used: flowUsed, total: flowTotal } = flowInfo.totalAmount;

  const { value: flowLeftValue, unit: flowLeftUnit } = formatBytes(flowTotal - flowUsed);
  const { value: flowUsedValue, unit: flowUsedUnit } = formatBytes(flowUsed);
  const { value: flowTotalValue, unit: flowTotalUnit } = formatBytes(flowTotal);

  const iconSize = 21;
  return (
    <VStack padding={true}>
      <HStack alignment="top">
        <Image
          filePath={Path.join(Script.directory, "image/telecom.min.png")}
          resizable={true}
          scaleToFit={true}
          frame={{ width: iconSize, height: iconSize }}
        />
        <Spacer />
        <HStack spacing={4} alignment={"lastTextBaseline"} padding={{ top: -3 }}>
          <Text font={"title2"} fontWeight={"semibold"}>
            {balance}
          </Text>
          <Text font={"caption2"} foregroundStyle={"secondaryLabel"} fontWeight={"semibold"}>
            {"元"}
          </Text>
        </HStack>
      </HStack>
      <Divider
        offset={{
          x: 0,
          y: -7,
        }}
      />
      <InfoBlock
        icon="antenna.radiowaves.left.and.right"
        value={flowUsedValue}
        max={flowTotalValue}
        current={flowLeftValue}
        unit={flowLeftUnit}
        color={"systemGreen"}
      />
      <InfoBlock
        icon="phone.fill"
        value={Number(voiceUsed)}
        max={voiceTotal}
        current={voiceUsed}
        unit={"MIN"}
        color={"systemBlue"}
      />
    </VStack>
  );
}

interface InfoBlockProps {
  icon: string;
  max: number;
  value: number;
  current: number;
  unit: string;
  color: Color;
}

function InfoBlock({ icon, value, max, unit, current, color }: InfoBlockProps) {
  const cornerRadius = 13;
  return (
    <ZStack alignment={"trailing"}>
      <Rectangle
        fill={"tertiarySystemFill"}
        clipShape={{
          type: "rect",
          cornerRadius: cornerRadius,
        }}
        overlay={
          <Rectangle
            fill={{
              gradient: true,
              color: color,
            }}
            scaleEffect={{
              x: value / max,
              y: 1,
              anchor: "leading",
            }}
            clipShape={{
              type: "rect",
              cornerRadius: cornerRadius,
            }}
          />
        }
      />
      <HStack padding={{ leading: 7, trailing: 5 }} fontWeight={"semibold"}>
        <Image systemName={icon} />
        <Spacer />
        <Text font={"footnote"} monospacedDigit={true}>
          {current}
        </Text>
        <Text
          font={"footnote"}
          padding={{ leading: -4, trailing: 2 }}
          monospacedDigit={true}
          foregroundStyle={"secondaryLabel"}>
          {unit}
        </Text>
      </HStack>
    </ZStack>
  );
}
