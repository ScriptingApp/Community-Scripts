import {
  NavigationStack,
  Navigation,
  HStack,
  Spacer,
  Text,
  List,
  TextField,
  Picker,
  DatePicker,
  Button,
  useObservable,
  useEffect,
} from "scripting";

let globalName: string;
let globalGender: string;
let globalDate: Date;

export function EditView({ date, gender, name }: { date: Date; gender: string; name: string }) {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <List
        navigationTitle="编辑"
        toolbar={{
          topBarLeading: [<Button title={"取消"} systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [
            <Button
              title={"保存"}
              systemImage={"checkmark"}
              action={() => {
                if (!globalName) {
                  return Dialog.alert({
                    message: "请输入姓名",
                  });
                }

                dismiss({
                  name: globalName,
                  gender: globalGender,
                  date: globalDate.getTime(),
                });
              }}
            />,
          ],
        }}>
        <HStack>
          <NameSection value={name} />
          <GenderSection value={gender} />
        </HStack>
        <TimeSection value={date} />
      </List>
      <Spacer />
    </NavigationStack>
  );
}

function NameSection({ value }: { value: string }) {
  const v = useObservable<string>(value);

  useEffect(() => {
    globalName = v.value;
  }, [v.value]);

  return <TextField title="姓名" prompt="请输入姓名" value={v} />;
}

function GenderSection({ value }: { value: string }) {
  const v = useObservable<string>(value);

  useEffect(() => {
    globalGender = v.value;
  }, [v.value]);

  return (
    <Picker title="性别" pickerStyle="segmented" value={v}>
      <Text tag={"男"}>男</Text>
      <Text tag={"女"}>女</Text>
    </Picker>
  );
}

function TimeSection({ value }: { value: Date }) {
  const v = useObservable<Date>(value);

  useEffect(() => {
    globalDate = v.value;
  }, [v.value]);

  return <DatePicker title="日期" datePickerStyle="graphical" value={v} />;
}
