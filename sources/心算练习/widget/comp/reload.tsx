import { Button, Image } from "scripting";
import { QuestionAppIntent } from "../../app_intents";

export function ReloadButton() {
  return (
    <Button
      intent={QuestionAppIntent(undefined)}
      frame={{ height: 1 }}
      buttonBorderShape={"circle"}
      buttonStyle={"plain"}>
      <Image systemName="arrow.clockwise" />
    </Button>
  );
}
