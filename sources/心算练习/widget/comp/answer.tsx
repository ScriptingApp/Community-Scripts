import { Button, Text } from "scripting";
import { IsAnswerAppIntent } from "../../app_intents";
import { readIsAnswer } from "../util/isAnswer";

export function IsAnswerButton({ answer }: { answer: number }) {
  const status = readIsAnswer();
  return (
    <Button intent={IsAnswerAppIntent(!status)} buttonStyle={"plain"}>
      <Text
        redacted={status ? "placeholder" : undefined}
        foregroundStyle={"secondaryLabel"}>
        {String(answer)}
      </Text>
    </Button>
  );
}
