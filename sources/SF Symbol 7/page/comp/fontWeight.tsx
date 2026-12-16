import { Button, FontWeight, HStack, Image, Menu, Text, Spacer, useContext } from "scripting";
import { GlobalContext } from "../ctx/global";

const type = [
  "ultraLight",
  "thin",
  "light",
  "regular",
  "medium",
  "semibold",
  "bold",
  "heavy",
  "black",
] as FontWeight[];

export function FontWeightSettingView() {
  const v = useContext(GlobalContext);

  const idx = type.indexOf(v.value.fontWeight);

  return (
    <HStack>
      <Text>重量</Text>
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
            systemImage={item === v.value.fontWeight ? "checkmark" : undefined}
            action={() =>
              v.setValue({
                ...v.value,
                fontWeight: item,
              })
            }
          />
        ))}
      </Menu>
    </HStack>
  );
}
