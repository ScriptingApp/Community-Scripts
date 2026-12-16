import { Button, HStack, Text, Spacer, Script } from "scripting";
import { ReloadIntent } from "../../app_intents";

export function View() {
  return (
    <Button buttonStyle={"plain"} intent={ReloadIntent(undefined)}>
      <HStack contentShape={"rect"}>
        <Text font={"headline"} lineLimit={1}>
          {Script.name}
        </Text>
        <Spacer />
      </HStack>
    </Button>
  );
}
