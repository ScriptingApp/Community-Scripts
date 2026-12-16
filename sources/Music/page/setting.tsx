import { Button, List, Navigation, NavigationStack, Text, Section, useObservable } from "scripting";
import { setting } from "../util/fs";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={"设置"}
        toolbar={{
          cancellationAction: [<Button title={"取消"} systemImage={"xmark"} action={dismiss} />],
          confirmationAction: [
            <Button
              title={"保存"}
              systemImage={"checkmark"}
              action={() => {
                setting.save();
                dismiss();
              }}
            />,
          ],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  return (
    <List>
      <Section
        header={<Text>{"下载路径"}</Text>}
        footer={<Text>{"仅支持位于 iCloud/Scripting 目录中的文件路径"}</Text>}>
        <PathView />
      </Section>
    </List>
  );
}

function PathView() {
  const v = useObservable(setting.path);
  return (
    <Button
      title={v.value}
      systemImage={"folder"}
      action={async () => {
        const path = await DocumentPicker.pickDirectory(FileManager.iCloudDocumentsDirectory);
        if (path) {
          setting.path = path;
          v.setValue(path);
        }
      }}
    />
  );
}
