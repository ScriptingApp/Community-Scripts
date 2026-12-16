import {
  VStack,
  HStack,
  Text,
  Spacer,
  Image,
  Divider,
  Button,
  gradient,
} from "scripting";
import { TitleView } from "../comp/title";
import { RefreshIntent } from "../../app_intents";

export function RefreshButtonView() {
  return (
    <Button
      intent={RefreshIntent(undefined)}
      buttonStyle={"plain"}
      foregroundStyle={"accentColor"}>
      <Image systemName="arrow.clockwise" />
    </Button>
  );
}

export function View({ data }: { data: any }) {
  const {
    f43, // 实时金价
    f58, // 名称
    f86, // 时间戳
    f169, // 涨跌额
    f170, // 涨跌幅
  } = data.data;

  return (
    <Button intent={RefreshIntent(undefined)} buttonStyle={"plain"}>
      <VStack
        padding
        alignment="leading"
        widgetBackground={gradient([
          { color: "systemBackground", location: 0 },
          { color: f169 > 0 ? "systemRed" : "systemGreen", location: 9 },
        ])}>
        <Spacer />
        <HStack>
          <Text font={"subheadline"} foregroundStyle={"secondaryLabel"}>
            {f58}
          </Text>
          <Spacer />
        </HStack>

        <Text font={"largeTitle"} bold padding={{ bottom: 2, top: 2 }}>
          {(f43 / 100).toFixed(2)} 元/克
        </Text>

        <Text
          font={"subheadline"}
          fontWeight={"semibold"}
          foregroundStyle={f169 > 0 ? "systemRed" : "systemGreen"}>
          {(f169 > 0 ? "+" : "") + (f169 / 100).toFixed(2)}(
          {(f170 / 100).toFixed(2)}%)
        </Text>

        <Text font={10} foregroundStyle={"secondaryLabel"} padding={{ top: 2 }}>
          {new Date(f86 * 1000).toLocaleString()}
        </Text>

        <Spacer />
      </VStack>
    </Button>
  );
}
