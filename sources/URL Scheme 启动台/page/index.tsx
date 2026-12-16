import {
  Button,
  List,
  Navigation,
  NavigationStack,
  Section,
  Script,
  Text,
  useObservable,
} from "scripting";
import { setting } from "../util/setting";
import { View as EditView } from "./edit";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack scrollDisabled={true}>
      <List
        navigationTitle={Script.name}
        toolbar={{
          topBarLeading: [<Button title="关闭" systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [
            <Button
              title="保存"
              systemImage={"checkmark"}
              action={() => {
                setting.save();
                dismiss();
              }}
            />,
          ],
        }}>
        <StackView />
      </List>
    </NavigationStack>
  );
}

function StackView() {
  return (
    <Section title={"内容"}>
      <ContentView />
    </Section>
  );
}

function ContentView() {
  const list = useObservable(setting.list);

  function onAdd(title: string, openurl: string) {
    setting.list = [...list.value, { title: title, openurl: openurl }];
    list.setValue(setting.list);
  }

  function onDelete(index: number) {
    setting.list = list.value.filter((_, idx) => idx !== index);
    list.setValue(setting.list);
  }

  function onEdit(index: number, title: string, openurl: string) {
    setting.list = [...list.value];
    setting.list[index] = { title: title, openurl: openurl };
    list.setValue(setting.list);
  }

  return (
    <>
      {list.value.map((i, index) => {
        return (
          <Button
            title={i.title}
            action={() => Safari.openURL(i.openurl)}
            trailingSwipeActions={{
              allowsFullSwipe: false,
              actions: [
                <Button
                  role={"destructive"}
                  title={"删除"}
                  systemImage={"trash"}
                  action={() => {
                    onDelete(index);
                  }}
                />,
                <Button
                  title={"编辑"}
                  systemImage={"square.and.pencil"}
                  action={async () => {
                    const r = await Navigation.present(
                      <EditView title={i.title} openurl={i.openurl} />
                    );
                    if (r) onEdit(index, r.title, r.openurl);
                  }}
                />,
              ],
            }}
          />
        );
      })}
      <Button
        title={"添加"}
        systemImage={"plus.circle.fill"}
        symbolRenderingMode={"multicolor"}
        action={async () => {
          const r = await Navigation.present(<EditView title={""} openurl={""} />);
          if (r) onAdd(r.title, r.openurl);
        }}
      />
    </>
  );
}
