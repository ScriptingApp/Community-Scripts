import {
  Button,
  Image,
  List,
  Navigation,
  NavigationStack,
  ProgressView,
  Section,
  TextField,
  useEffect,
  useObservable,
} from "scripting";
import { telecom } from "../util/telecom";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={"设置"}
        toolbar={{
          topBarLeading: [<Button title={"关闭"} systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [<SaveButton />],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  return (
    <List>
      <Section title={"账号信息"}>
        <PhoneNumField />
        <PassordField />
        <DeviceIdField />
      </Section>
    </List>
  );
}

function PhoneNumField() {
  const value = useObservable(telecom.phonenum);
  useEffect(() => {
    telecom.phonenum = value.value;
  }, [value.value]);
  return <TextField title={"手机号"} value={value} />;
}

function PassordField() {
  const value = useObservable(telecom.password);
  useEffect(() => {
    telecom.password = value.value;
  }, [value.value]);
  return <TextField title={"密码"} value={value} />;
}

function DeviceIdField() {
  const value = useObservable(telecom.deviceID);
  useEffect(() => {
    telecom.deviceID = value.value;
  }, [value.value]);
  return <TextField title={"设备ID"} value={value} />;
}

function SaveButton() {
  const dismiss = Navigation.useDismiss();
  const load = useObservable<boolean>(false);
  return (
    <Button
      action={async () => {
        load.setValue(true);
        try {
          await telecom.fetch_data();
          telecom.save();
          dismiss();
        } catch (e) {
          Dialog.alert({
            title: "错误",
            message: String(e),
          });
        } finally {
          load.setValue(false);
        }
      }}>
      {load.value ? <ProgressView /> : <Image systemName={"checkmark"} />}
    </Button>
  );
}
