import {
  Button,
  List,
  Navigation,
  NavigationStack,
  Section,
  TextField,
  useEffect,
  useObservable,
} from "scripting";
import { ssh } from "../util/ssh";

export function SettingView() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={"设置"}
        toolbar={{
          topBarLeading: [<Button title={"取消"} systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [
            <Button
              title={"保存"}
              systemImage={"checkmark"}
              action={() => {
                ssh.save();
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
      <Section title={"SSH"}>
        <ItemView title={"域名"} field={"host"} />
        <ItemView title={"端口"} field={"port"} />
        <ItemView title={"用户名"} field={"username"} />
        <ItemView title={"密码"} field={"password"} />
      </Section>
    </List>
  );
}

function ItemView({ title, field }: { title: string; field: string }) {
  // @ts-ignore
  const value = useObservable(ssh[field]);
  useEffect(() => {
    // @ts-ignore
    ssh[field] = value.value;
  }, [value.value]);
  return <TextField title={title} value={value} />;
}
