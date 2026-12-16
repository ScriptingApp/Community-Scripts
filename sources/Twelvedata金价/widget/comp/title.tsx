import { HStack, Text, Spacer, Image } from "scripting";
import { RefreshButtonView } from "./refresh";

export function TitleView({ updateTime }: { updateTime: string }) {
  const iconSize = 18;

  return (
    <>
      <HStack>
        <Image
          imageUrl="https://intercom.help/twelvedata/assets/favicon"
          clipShape={{
            type: "rect",
            cornerRadius: 4,
          }}
          frame={{ width: iconSize, height: iconSize }}
          resizable
        />
        <Text font={"headline"}>{"国际金价"}</Text>
        <Spacer />
        <RefreshButtonView offset={{ x: 0, y: 2 }} />
      </HStack>

      <Text font={10} foregroundStyle={"secondaryLabel"}>
        {updateTime}
      </Text>
    </>
  );
}
