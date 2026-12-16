import { VStack, HStack, Text, Spacer, Divider } from "scripting";
import { TitleView } from "../comp/title";

export function View({ data }: { data: any }) {
  const { close, open, high, timestamp } = data;

  const open_price = Number(open).toFixed(2);
  const close_price = Number(close).toFixed(2);
  const high_price = Number(high).toFixed(2);

  return (
    <VStack padding alignment="leading">
      <TitleView updateTime={new Date(timestamp * 1000).toLocaleString()} />

      <Divider />

      <HStack>
        <Text font={"footnote"} foregroundStyle={"secondaryLabel"}>
          开盘
        </Text>
        <Spacer />
        <Text
          font={"subheadline"}
          fontWeight={"semibold"}
          foregroundStyle={open > 0 ? "systemRed" : "systemGreen"}>
          {open > 0 ? "+" + open_price : open_price}
        </Text>
      </HStack>
      <Text font={"title"} bold padding={{ bottom: -6 }}>
        {close_price}
      </Text>

      <Divider />

      <HStack>
        <Text font={"footnote"} foregroundStyle={"secondaryLabel"}>
          最高
        </Text>
        <Spacer />
        <Text
          font={"subheadline"}
          fontWeight={"semibold"}
          foregroundStyle={"systemOrange"}>
          {high_price}
        </Text>
      </HStack>
      <Spacer />
    </VStack>
  );
}
