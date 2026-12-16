import { VStack, Text, Link, HStack, Spacer, Divider } from "scripting";

export function View({ data }: { data: any }) {
  const songName = data?.data?.songName;
  // const singerName = data?.data?.singerName;
  const lyrics = data?.data?.texts[0];
  const songId = data?.data?.songId;
  // const url = "https://music.163.com/#/song?id=" + songId;
  const appUrl = `orpheus://song/${songId}`;

  return (
    <Link url={appUrl} buttonStyle={"plain"}>
      <VStack alignment={"leading"}>
        <HStack padding={{ bottom: -4 }}>
          <Text lineLimit={1} bold>
            {songName}
          </Text>
          <Spacer />
        </HStack>

        <Divider />

        <Text
          lineLimit={2}
          font={"subheadline"}
          //   minScaleFactor={0.7}
          padding={{ bottom: -4 }}
          foregroundStyle={"secondaryLabel"}>
          {lyrics}
        </Text>
        <Spacer />
      </VStack>
    </Link>
  );
}
