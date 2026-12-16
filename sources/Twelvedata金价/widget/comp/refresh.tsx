import { Button, Image } from "scripting";
import { RefreshIntent } from "../../app_intents";

export function RefreshButtonView() {
  return (
    <Button
      intent={RefreshIntent(undefined)}
      buttonStyle={"plain"}
      foregroundStyle={"accentColor"}>
      <Image systemName="arrow.clockwise" />
    </Button>
  );
}
