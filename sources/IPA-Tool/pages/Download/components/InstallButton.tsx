import { Button, HStack, Image, Path2D, PathShape, Text, type Color } from "scripting";
import {
  pickAppIconDarkModeAccentColor,
  pickAppIconLightModeAccentColor,
} from "../../../components/AppIconStyle";
import { tr } from "../../../localization";
import { makeDownloadActionBackground } from "./DownloadActionBackground";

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
        background={makeDownloadActionBackground(35, dominantColors)}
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
