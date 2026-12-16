import { RoundedRectangle, Shape } from "scripting";

const commonProps = {
  cornerRadius: 9,
  clipShape: {
    type: "rect",
    cornerRadius: 9,
  } as Shape,
};

export function BackgroundView({ isHighLight }: { isHighLight: boolean | null }) {
  if (isHighLight === null) {
    return (
      <RoundedRectangle
        {...commonProps}
        fill={"quaternarySystemFill"}
        stroke={{
          strokeStyle: { lineWidth: 2 },
          shapeStyle: "quaternarySystemFill",
        }}
      />
    );
  }

  return (
    <RoundedRectangle
      {...commonProps}
      fill={"systemBackground"}
      shadow={{
        color: isHighLight ? "secondaryLabel" : "tertiaryLabel",
        radius: 4,
      }}
    />
  );
}
