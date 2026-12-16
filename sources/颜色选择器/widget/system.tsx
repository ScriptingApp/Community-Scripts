import { Button, HStack, Rectangle, Color } from "scripting";
import { getRandomColors } from "../util/color";
import { ReloadIntent } from "../app_intents";

export function View() {
  const { color1, color2, color3, color4 } = getRandomColors();
  return (
    <Button buttonStyle={"plain"} intent={ReloadIntent(undefined)}>
      <HStack
        spacing={0}
        clipShape={{
          type: "rect",
          cornerRadius: 21,
          style: "continuous",
        }}
        padding>
        <ColorBlock color={color1} />
        <ColorBlock color={color2} />
        <ColorBlock color={color3} />
        <ColorBlock color={color4} />
      </HStack>
    </Button>
  );
}

function ColorBlock({ color }: { color: Color }) {
  return <Rectangle fill={color} />;
}
