import { Button, HStack, Image, Menu, Spacer, SymbolVariants, Text, useContext } from "scripting";
import { GlobalContext } from "../ctx/global";

const variants = ["none", "circle", "square", "rectangle", "fill", "slash"] as SymbolVariants[];

export function VariantSettingView() {
  const v = useContext(GlobalContext);

  return (
    <HStack>
      <Text>效果</Text>
      <Spacer />
      <Menu
        label={
          <HStack>
            <Text>{v.value.variant}</Text>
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
        {variants.map((item) => (
          <Button
            title={item}
            systemImage={item === v.value.variant ? "checkmark" : undefined}
            action={() =>
              v.setValue({
                ...v.value,
                variant: item,
              })
            }
          />
        ))}
      </Menu>
    </HStack>
  );
}
