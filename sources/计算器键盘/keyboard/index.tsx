import { Button, Capsule, HStack, Image, Spacer, Text, VStack } from "scripting";
import { calculate } from "../util/calculation";

let input: string = "";

export function View() {
  const insert = async (text: string) => {
    CustomKeyboard.playInputClick();
    CustomKeyboard.insertText(text);
    input += text;
  };

  const replaceInput = (text: string) => {
    CustomKeyboard.playInputClick();
    for (let i = 0; i < input.length; i++) {
      CustomKeyboard.deleteBackward();
    }
    CustomKeyboard.insertText(text);
    input = text;
  };

  return (
    <VStack padding={true} font={"title"}>
      <HStack>
        <GlassSymbolButton
          symbol={"chevron.backward"}
          action={() => CustomKeyboard.dismissToHome()}
        />
        <Spacer />
        <GlassSymbolButton
          title={"C"}
          action={() => {
            for (let i = 0; i < input.length; i++) {
              CustomKeyboard.deleteBackward();
            }
            input = "";
          }}
        />
        <Spacer />
        <GlassSymbolButton
          symbol={"delete.backward"}
          action={() => {
            CustomKeyboard.deleteBackward();
            input = input.slice(0, -1);
          }}
        />
        <Spacer />
        <GlassSymbolButton symbol={"divide"} action={() => insert("÷")} />
      </HStack>
      <HStack font={"title"}>
        <GlassSymbolButton title={"7"} action={() => insert("7")} />
        <Spacer />
        <GlassSymbolButton title={"8"} action={() => insert("8")} />
        <Spacer />
        <GlassSymbolButton title={"9"} action={() => insert("9")} />
        <Spacer />
        <GlassSymbolButton symbol={"xmark"} action={() => insert("×")} />
      </HStack>
      <HStack font={"title"}>
        <GlassSymbolButton title={"4"} action={() => insert("4")} />
        <Spacer />
        <GlassSymbolButton title={"5"} action={() => insert("5")} />
        <Spacer />
        <GlassSymbolButton title={"6"} action={() => insert("6")} />
        <Spacer />
        <GlassSymbolButton symbol={"minus"} action={() => insert("-")} />
      </HStack>
      <HStack font={"title"}>
        <GlassSymbolButton title={"1"} action={() => insert("1")} />
        <Spacer />
        <GlassSymbolButton title={"2"} action={() => insert("2")} />
        <Spacer />
        <GlassSymbolButton title={"3"} action={() => insert("3")} />
        <Spacer />
        <GlassSymbolButton symbol={"plus"} action={() => insert("+")} />
      </HStack>
      <HStack font={"title"}>
        <GlassSymbolButton symbol={"chevron.down"} action={() => CustomKeyboard.dismiss()} />
        <Spacer />
        <GlassSymbolButton title={"0"} action={() => insert("0")} />
        <Spacer />
        <GlassSymbolButton title={"."} action={() => insert(".")} />
        <Spacer />
        <GlassSymbolButton
          symbol={"equal"}
          action={() => {
            const result = calculate(input);
            if (result !== null) {
              replaceInput(result);
            }
          }}
        />
      </HStack>
    </VStack>
  );
}

function GlassSymbolButton({
  action,
  title,
  symbol,
}: {
  action: () => void;
  title?: string;
  symbol?: string;
}) {
  return (
    <Button buttonStyle={"glass"} action={action}>
      <Capsule
        hidden={true}
        overlay={symbol ? <Image systemName={symbol} /> : <Text>{title || ""}</Text>}
      />
    </Button>
  );
}
