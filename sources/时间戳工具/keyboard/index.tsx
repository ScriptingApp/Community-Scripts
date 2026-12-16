import {
  Divider,
  VStack,
  Spacer,
  Text,
  DatePicker,
  useObservable,
  Button,
  HStack,
  Image,
} from "scripting";

export function View() {
  return (
    <VStack padding={true}>
      <DatePickerView />
    </VStack>
  );
}

function DatePickerView() {
  const v = useObservable<Date>(new Date());
  return (
    <>
      <HStack>
        <Button buttonStyle={"plain"} action={() => CustomKeyboard.dismissToHome()}>
          <Image
            systemName={"chevron.backward.circle.fill"}
            symbolRenderingMode={"hierarchical"}
            font={"title"}
          />
        </Button>
        <Spacer />
      </HStack>

      <Spacer />
      <Text font={"largeTitle"} foregroundStyle={"secondaryLabel"} padding={true}>
        {String(v.value.getTime())}
      </Text>
      <Spacer />

      <DatePicker title={"选择时间"} foregroundStyle={"secondaryLabel"} value={v} />
      <Divider />
      <HStack>
        <Button title={"取消"} buttonStyle={"bordered"} action={() => CustomKeyboard.dismiss()} />
        <Spacer />
        <Button
          title={"确认"}
          buttonStyle={"bordered"}
          action={() => CustomKeyboard.insertText(String(v.value.getTime()))}
        />
      </HStack>
    </>
  );
}
