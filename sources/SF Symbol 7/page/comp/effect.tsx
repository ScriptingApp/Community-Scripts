import {
  DiscreteSymbolEffect,
  HStack,
  Text,
  Spacer,
  Menu,
  Button,
  Image,
  useContext,
} from "scripting";
import { GlobalContext } from "../ctx/global";

const effects: Record<string, DiscreteSymbolEffect[]> = {
  "弹跳 Bounce": ["bounce", "bounceByLayer", "bounceDown", "bounceUp", "bounceWholeSymbol"],
  "呼吸 Breathe": [
    "breathe",
    "breatheByLayer",
    "breathePlain",
    "breathePulse",
    "breatheWholeSymbol",
  ],
  "脉冲 Pulse": ["pulse", "pulseByLayer", "pulseWholeSymbol"],
  "旋转 Rotate": [
    "rotate",
    "rotateByLayer",
    "rotateClockwise",
    "rotateCounterClockwise",
    "rotateWholeSymbol",
  ],
  "颜色变化 VariableColor": [
    "variableColor",
    "variableColorIterative",
    "variableColorDimInactiveLayers",
    "variableColorHideInactiveLayers",
    "variableColorCumulative",
  ],
  "摇晃 Wiggle": [
    "wiggle",
    "wiggleLeft",
    "wiggleRight",
    "wiggleUp",
    "wiggleDown",
    "wiggleForward",
    "wiggleBackward",
    "wiggleByLayer",
    "wiggleWholeSymbol",
    "wiggleClockwise",
    "wiggleCounterClockwise",
  ],
};

export function EffectSettingView() {
  const v = useContext(GlobalContext);

  return (
    <HStack>
      <Text>效果</Text>
      <Spacer />
      <Menu
        label={
          <HStack>
            <Text>{v.value.effect}</Text>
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
        {Object.keys(effects).map((effectGroup) => (
          <Menu title={effectGroup}>
            {effects[effectGroup].map((item) => (
              <Button
                title={item}
                systemImage={item === v.value.effect ? "checkmark" : undefined}
                action={() =>
                  v.setValue({
                    ...v.value,
                    effect: item,
                  })
                }
              />
            ))}
          </Menu>
        ))}
      </Menu>
    </HStack>
  );
}
