import { Button, Capsule, HStack, Image, Path2D, PathShape, Text, gradient, type Color, type DynamicShapeStyle } from "scripting";
import {
  makeAppIconColor,
  pickAppIconBackgroundColor,
  pickAppIconDarkModeAccentColor,
  pickAppIconLightModeAccentColor,
} from "../../../components/AppIconStyle";
import { tr } from "../../../localization"

const glyphSize = 17;
const glyphFrame = { width: glyphSize, height: glyphSize };
const packagePath = typeof PathShape !== "undefined" && typeof Path2D === "function" ? new Path2D(path => {
  const strokes = [
    [[4, 11.4], [4, 16.8], [12, 21], [20, 16.8], [20, 11.4]],
    [[12, 21], [12, 13]],
    [[12, 13], [8.5, 15.2], [0.9, 11], [4, 8], [12, 12.1], [20, 8], [23.1, 11], [15.5, 15.2], [12, 13]],
    [[4, 8], [8.2, 5.6], [12, 7.5], [15.8, 5.6], [20, 8]],
  ];
  for (const stroke of strokes) {
    path.addLines(stroke.map(([x, y]) => ({ x: x * glyphSize / 24, y: y * glyphSize / 24 })));
  }
}) : undefined;

const glassFace: DynamicShapeStyle = {
  light: gradient("linear", {
    colors: ["rgba(255,255,255,0.71)", "rgba(250,252,251,0.42)", "rgba(246,250,249,0.24)"],
    startPoint: "topLeading",
    endPoint: "bottomTrailing",
  }),
  dark: gradient("linear", {
    colors: ["rgba(255,255,255,0.23)", "rgba(255,255,255,0.15)", "rgba(255,255,255,0.08)"],
    startPoint: "topLeading",
    endPoint: "bottomTrailing",
  }),
};

const glassRim: DynamicShapeStyle = {
  light: gradient("linear", {
    colors: ["rgba(255,255,255,0.94)", "rgba(255,255,255,0.44)"],
    startPoint: "top",
    endPoint: "bottom",
  }),
  dark: gradient("linear", {
    colors: ["rgba(255,255,255,0.40)", "rgba(255,255,255,0.13)"],
    startPoint: "top",
    endPoint: "bottom",
  }),
};

const supportsInstallGlass = Number.parseInt(Device.systemVersion, 10) >= 26 && typeof UIGlass !== "undefined";

const glassSheen: DynamicShapeStyle = {
  light: gradient("linear", {
    colors: ["rgba(255,255,255,0.23)", "clear", "rgba(50,65,70,0.06)"],
    startPoint: "topLeading",
    endPoint: "bottomTrailing",
  }),
  dark: gradient("linear", {
    colors: ["rgba(255,255,255,0.14)", "clear", "rgba(10,16,23,0.08)"],
    startPoint: "topLeading",
    endPoint: "bottomTrailing",
  }),
};

const mixAccent = (color: RGBAColor | null, neutral: number, blend: number): Color => {
  if (!color) return "label";
  const [red, green, blue] = [color.red, color.green, color.blue]
    .map(channel => Math.round(neutral * (1 - blend) + channel * 255 * blend));
  return `rgba(${red},${green},${blue},1)`;
};

export default function InstallButton({ dominantColors, action }: {
  dominantColors?: RGBAColor[];
  action: () => void;
}) {
  const glass = supportsInstallGlass ? UIGlass.regular() : undefined;
  const iconColor = glass ? pickAppIconBackgroundColor(dominantColors) : null;
  const installGlass = glass && {
    glass: iconColor ? glass.tint(makeAppIconColor(iconColor, 0.04)) : glass,
    shape: "capsule" as const,
  };
  const tint = {
    light: mixAccent(pickAppIconLightModeAccentColor(dominantColors), 28, 0.39),
    dark: mixAccent(pickAppIconDarkModeAccentColor(dominantColors), 255, 0.32),
  };

  return (
    <Button action={action} buttonStyle="borderless" accessibilityLabel={tr("安装")}>
      <HStack
        spacing={5}
        frame={{ width: 75, minHeight: 44 }}
        contentShape="rect"
        background={
          <Capsule
            fill={installGlass ? glassSheen : glassFace}
            stroke={installGlass ? undefined : { shapeStyle: glassRim, strokeStyle: { lineWidth: 0.75 } }}
            frame={{ height: 35 }}
            glassEffect={installGlass}
            shadow={installGlass ? undefined : { color: "rgba(14,22,28,0.19)", radius: 3, y: 2 }}
            allowsHitTesting={false}
            accessibilityHidden
          />
        }
      >
        {packagePath ? (
          <PathShape
            path={packagePath}
            frame={glyphFrame}
            fill="clear"
            stroke={{ shapeStyle: tint, strokeStyle: { lineWidth: 1.3, lineCap: "round", lineJoin: "round" } }}
            accessibilityHidden
          />
        ) : (
          <Image systemName="shippingbox" font={14} foregroundStyle={tint} frame={glyphFrame} accessibilityHidden />
        )}
        <Text font={13} fontWeight="semibold" foregroundStyle={tint} lineLimit={1}>{tr("安装")}</Text>
      </HStack>
    </Button>
  );
}
