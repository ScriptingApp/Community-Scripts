import { Capsule, gradient, type DynamicShapeStyle } from "scripting";
import { makeAppIconColor, pickAppIconBackgroundColor } from "../../../components/AppIconStyle";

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

const supportsGlass = Number.parseInt(Device.systemVersion, 10) >= 26 && typeof UIGlass !== "undefined";

export const makeDownloadActionBackground = (height: number, dominantColors?: RGBAColor[]) => {
  const glass = supportsGlass ? UIGlass.regular() : undefined;
  const iconColor = glass ? pickAppIconBackgroundColor(dominantColors) : null;
  const glassEffect = glass && {
    glass: iconColor ? glass.tint(makeAppIconColor(iconColor, 0.04)) : glass,
    shape: "capsule" as const,
  };

  return <Capsule
    fill={glassEffect ? glassSheen : glassFace}
    stroke={glassEffect ? undefined : { shapeStyle: glassRim, strokeStyle: { lineWidth: 0.75 } }}
    frame={{ height }}
    glassEffect={glassEffect}
    shadow={glassEffect ? undefined : { color: "rgba(14,22,28,0.19)", radius: 3, y: 2 }}
    allowsHitTesting={false}
    accessibilityHidden
  />;
};
