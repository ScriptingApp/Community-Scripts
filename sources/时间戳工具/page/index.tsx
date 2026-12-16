import {
  List,
  NavigationStack,
  Section,
  Script,
  Text,
  TextField,
  useObservable,
  Button,
  Navigation,
} from "scripting";

export function View() {
  const dismiss = Navigation.useDismiss();

  return (
    <NavigationStack>
      <List
        navigationTitle={Script.name}
        navigationBarTitleDisplayMode={"inline"}
        toolbar={{
          topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
        }}>
        <Section title={"测试"}>
          <TestView />
        </Section>
      </List>
    </NavigationStack>
  );
}

function TestView() {
  const query = useObservable<string>("");
  return <TextField title={"点击确认"} autofocus={true} value={query} />;
}
