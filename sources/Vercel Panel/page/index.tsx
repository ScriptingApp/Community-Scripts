import {
  Button,
  List,
  Navigation,
  NavigationStack,
  ProgressView,
  Script,
  Section,
  Text,
  useEffect,
  useObservable,
} from "scripting";
import { api } from "../class/api";
import { View as SettingView } from "./setting";
import { View as Legend } from "../comp/home";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={Script.name}
        toolbar={{
          topBarLeading: [<Button title={"关闭"} systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [
            <Button
              title={"设置"}
              systemImage={"gear"}
              action={() => Navigation.present(<SettingView />)}
            />,
          ],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  const data = useObservable<any>(null);

  async function init() {
    try {
      const r = await api.getUsage();
      if (r.error) throw new Error(r.error.message);
      if (r) data.setValue(r);
    } catch (e) {
      await Dialog.alert({ message: String(e) });
      await Navigation.present(<SettingView />);
      init();
    }
  }

  useEffect(() => {
    init();
  }, []);

  if (data.value === null) return <ProgressView />;
  return (
    <List
      refreshable={async () => {
        await Promise.all([init(), new Promise((r: any) => setTimeout(r, 500))]);
      }}>
      <Section header={<Text>{"Usage"}</Text>}>
        <Legend usage={data.value.data.usage} />
      </Section>
    </List>
  );
}
