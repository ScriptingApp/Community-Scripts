import {
  VStack,
  HStack,
  Text,
  Spacer,
  Image,
  Chart,
  LineChart,
  Button,
  Link,
} from "scripting";
import { RefreshIntent } from "../../app_intents";

export function View({ data, type }: { data: any; type: string }) {
  const info = data.slice(-30);
  const values = info.map((d: any) => d[2]);
  const minY = Math.min(...values);

  const currentInfo = info[info.length - 1];
  const [date, open, close, lowest, highest] = currentInfo;

  const LastInfo = info[info.length - 2];
  const [LastDate, LastOpen, LastClose, LastLowest, LastHighest] = LastInfo;

  const dif = close - LastClose;
  const rate = (dif / LastClose) * 100;

  const state = dif > 0;
  const symbol = state ? "+" : "";
  const color = state ? "systemRed" : "systemGreen";

  const shadowSize = 7;
  return (
    <VStack padding alignment="leading">
      <Link url={"https://www.sge.com.cn/sjzx/mrhq"} buttonStyle={"plain"}>
        <VStack alignment={"leading"}>
          <HStack>
            <Image
              foregroundStyle={color}
              systemName={
                state ? "arrowtriangle.up.fill" : "arrowtriangle.down.fill"
              }
            />
            <Text padding={{ leading: -6 }} font={"headline"}>
              SHAU
            </Text>
            <Spacer />
          </HStack>
          <Text
            font={"caption2"}
            foregroundStyle={"secondaryLabel"}
            fontWeight={"semibold"}>
            {type}
          </Text>
        </VStack>
      </Link>

      <Button intent={RefreshIntent(undefined)} buttonStyle={"plain"}>
        <VStack>
          <Chart
            chartXAxis={"hidden"}
            chartYAxis={"hidden"}
            padding={{ top: -4, bottom: 8 }}>
            <LineChart
              marks={info.map((item: any) => ({
                label: item[0],
                value: item[2] - minY,
                foregroundStyle: color,
                shadow: {
                  color: color,
                  radius: shadowSize,
                  y: shadowSize,
                },
              }))}
            />
          </Chart>

          <HStack alignment={"bottom"} padding={{ top: -12 }}>
            <Text
              monospacedDigit={true}
              font={"largeTitle"}
              padding={{ bottom: -6, trailing: -12 }}
              fontWidth={"compressed"}>
              {currentInfo[2]}
            </Text>
            <Spacer />
            <VStack spacing={0} alignment={"trailing"}>
              <Text
                monospacedDigit={true}
                font={"caption"}
                fontWeight={"semibold"}
                foregroundStyle={color}>
                {symbol + dif.toFixed(2)}
              </Text>
              <Text
                monospacedDigit={true}
                font={"caption"}
                fontWeight={"semibold"}
                foregroundStyle={color}>
                {symbol + rate.toFixed(2)}%
              </Text>
            </VStack>
          </HStack>
        </VStack>
      </Button>
    </VStack>
  );
}
