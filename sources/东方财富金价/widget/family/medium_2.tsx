import { VStack, HStack, Text, Spacer, Image, Divider } from "scripting";
import { TitleView } from "../comp/title";

export function View({ data }: { data: any }) {
  const {
    f43, // 实时金价
    f58, // 名称
    f86, // 时间戳
    f169, // 涨跌额
    f170, // 涨跌幅
  } = data.data;

  return (
    <VStack padding alignment="leading">
      <TitleView updateTime={new Date(f86 * 1000).toLocaleString()} />

      <Divider />

      <Text font={"subheadline"} foregroundStyle={"secondaryLabel"}>
        {f58}
      </Text>
      <Spacer />
      <Text
        font={"subheadline"}
        fontWeight={"semibold"}
        foregroundStyle={f169 > 0 ? "systemRed" : "systemGreen"}>
        {(f169 > 0 ? "+" : "") + (f169 / 100).toFixed(2)}(
        {(f170 / 100).toFixed(2)}%)
      </Text>

      <Text font={"largeTitle"} bold padding={{ bottom: -6 }}>
        {(f43 / 100).toFixed(2)} 元/克
      </Text>
    </VStack>
  );
}
