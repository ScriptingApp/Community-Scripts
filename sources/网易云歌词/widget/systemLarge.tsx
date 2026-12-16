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
      <VStack padding alignment={"leading"}>
        <HStack>
          <Text lineLimit={1} bold font={"title"}>
            {songName}
          </Text>
          <Spacer />
        </HStack>

        <Divider />

        <Text
          lineLimit={17}
          padding={{ bottom: -8 }}
          minScaleFactor={0.7}
          foregroundStyle={"secondaryLabel"}>
          {lyrics}
        </Text>
        <Spacer />
      </VStack>
    </Link>
  );
}
