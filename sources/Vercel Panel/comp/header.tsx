import { HStack, Image, Link, Path, Script, Spacer, Text } from "scripting";

export function View() {
  return (
    <Link url={`https://vercel.com`} buttonStyle={"plain"}>
      <HStack>
        <Image
          filePath={{
            dark: Path.join(Script.directory, "image/dark.png"),
            light: Path.join(Script.directory, "image/light.png"),
          }}
          resizable={true}
          scaleToFit={true}
          padding={{ top: 3, bottom: 3 }}
          frame={{ height: 21 }}
        />
        <Spacer />
        <Text font={"headline"} padding={{ top: -2 }}>
          {"Usage"}
        </Text>
      </HStack>
    </Link>
  );
}
