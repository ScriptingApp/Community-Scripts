import { HStack, Image, Link, Path, Script, Spacer, Text } from "scripting";
import { api } from "../class/api";
export function View() {
  return (
    <Link url={`https://app.netlify.com/teams/${api.team}/billing/general`} buttonStyle={"plain"}>
      <HStack>
        <Image
          filePath={Path.join(Script.directory, "image/logo.png")}
          resizable={true}
          scaleToFit={true}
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
