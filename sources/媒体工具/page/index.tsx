import { Button, List, Navigation, NavigationStack, Script, Section } from "scripting";
import { View as AudioButton } from "./audio";
import { View as VideoButton } from "./video";
import { View as ComposeButton } from "./compose";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={Script.name}
        toolbar={{
          topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  return (
    <List>
      <Section title="转码">
        <VideoButton />
        <AudioButton />
      </Section>
      <Section title="合并">
        <ComposeButton />
      </Section>
    </List>
  );
}
