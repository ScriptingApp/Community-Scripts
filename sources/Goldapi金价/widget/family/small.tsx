import { VStack, HStack, Text, Spacer, Image, Divider } from "scripting";
import { TitleView } from "../comp/title";

export function View({ data }: { data: any }) {
  const { price, open_price, high_price, timestamp } = data;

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
          foregroundStyle={open_price > 0 ? "systemRed" : "systemGreen"}>
          {open_price > 0 ? "+" + open_price : open_price}
        </Text>
      </HStack>
      <Text font={"title"} bold padding={{ bottom: -6 }}>
        {price.toFixed(2)}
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
