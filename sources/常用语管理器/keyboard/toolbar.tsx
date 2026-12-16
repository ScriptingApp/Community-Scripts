import { HStack, Spacer, Text, Button, Image, Script } from "scripting";
import { StorageData, setStorage } from "../util/storage";

export function View({
  data,
  setData,
}: {
  data: StorageData;
  setData: (d: StorageData) => void;
}) {
  return (
    <HStack>
      <HStack>
        <Button
          contentShape={"circle"}
          buttonBorderShape={"circle"}
          buttonStyle={"bordered"}
          foregroundStyle={{
            light: "darkGray",
            dark: "lightGray",
          }}
          action={async () => {
            await CustomKeyboard.dismissToHome();
          }}>
          <Image systemName="chevron.left" padding={2} />
        </Button>

        <Text font={"title2"} fontWeight={"semibold"}>
          {Script.name}
        </Text>
      </HStack>

      <Spacer />

      {/* <Button
        buttonBorderShape={"circle"}
        buttonStyle={"bordered"}
        action={async () => {
          await Safari.openURL(Script.createRunURLScheme(Script.name));
        }}>
        <Image
          font={"caption"}
          fontWeight={"bold"}
          systemName="pencil"
          padding={4}
          foregroundStyle={{
            light: "darkGray",
            dark: "lightGray",
          }}
        />
      </Button> */}
      <Button
        buttonBorderShape={"circle"}
        buttonStyle={"bordered"}
        action={async () => {
          const text = await Clipboard.getText();
          if (text) {
            const newData = [
              { title: new Date().toLocaleDateString("zh-CN"), content: text },
              ...data,
            ];
            setData(newData);
            setStorage(newData);
          }
        }}>
        <Image
          font={"caption"}
          fontWeight={"bold"}
          systemName="plus"
          padding={4}
          foregroundStyle={{
            light: "darkGray",
            dark: "lightGray",
          }}
        />
      </Button>
      <Button
        buttonBorderShape={"circle"}
        buttonStyle={"bordered"}
        action={() => {
          CustomKeyboard.dismiss();
        }}>
        <Image
          font={"caption"}
          fontWeight={"bold"}
          systemName="xmark"
          padding={4}
          foregroundStyle={{
            light: "darkGray",
            dark: "lightGray",
          }}
        />
      </Button>
    </HStack>
  );
}
