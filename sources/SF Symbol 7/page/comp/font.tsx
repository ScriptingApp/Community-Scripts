import { Button, Font, HStack, Text, Spacer, Image, Menu, useContext } from "scripting";
import { GlobalContext } from "../ctx/global";

const type = [
  "largeTitle",
  "title",
  "title2",
  "title3",
  "headline",
  "subheadline",
  "body",
  "callout",
  "footnote",
  "caption",
  "caption2",
] as Font[];

export function FontSettingView() {
  const v = useContext(GlobalContext);

  const idx = type.indexOf(v.value.font);

  return (
    <HStack>
      <Text>大小</Text>
      <Spacer />
      <Menu
        label={
          <HStack>
            <Text>{type[idx] || "undefined"}</Text>
            <Image
              systemName={"chevron.up.chevron.down"}
              foregroundStyle={"tertiaryLabel"}
              imageScale={"small"}
              fontWeight={"medium"}
            />
          </HStack>
        }
        buttonStyle={"plain"}
        foregroundStyle={"secondaryLabel"}>
        {type.map((item) => (
          <Button
            title={item}
            systemImage={item === v.value.font ? "checkmark" : undefined}
            action={() =>
              v.setValue({
                ...v.value,
                font: item,
              })
            }
          />
        ))}
      </Menu>
    </HStack>
  );
}
