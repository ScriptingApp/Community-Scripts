import { HStack, VStack, Spacer, Text, Color, Shape } from "scripting";
import { PalaceData } from "../util/types";

const globalFontSize = Device.isiPhone ? "caption" : undefined;

const highlightContainer = {
  clipShape: {
    type: "rect",
    cornerRadius: 3,
    // style: "continuous",
  } as Shape,
};

export function PalaceTextView({ palace }: { palace: PalaceData }) {
  const {
    // index,
    name,
    heavenlyStem,
    earthlyBranch,
    majorStars,
    minorStars,
    adjectiveStars,
    isBodyPalace,
    decadal,
    ages,
    changsheng12,
    boshi12,
    // jiangqian12,
    // suiqian12,
  } = palace;

  const fontSpacing = -1;

  return (
    <VStack font={globalFontSize} padding={6} spacing={fontSpacing}>
      <HStack alignment={"top"} padding={{ bottom: -8 }}>
        <VStack
          spacing={fontSpacing}
          alignment={"leading"}
          fontWeight={"medium"}
          padding={{ trailing: -8 }}>
          <MajorStarView stars={majorStars} nameColor="orange" />
          <MajorStarView stars={minorStars} nameColor="brown" />
        </VStack>

        <Spacer />

        <VStack spacing={fontSpacing} alignment={"trailing"}>
          {adjectiveStars.map((s) => {
            return <Text foregroundStyle={"secondaryLabel"}>{s.name}</Text>;
          })}
        </VStack>
      </HStack>

      <Spacer />

      <VStack
        font={globalFontSize}
        fontWidth={"compressed"}
        foregroundStyle="systemGray"
        spacing={fontSpacing}
        padding={{ bottom: 4 }}>
        <Text>{ages.slice(0, 6).join(",")}</Text>
        <Text>{ages.slice(6).join(",")}</Text>
      </VStack>

      <HStack>
        <Text foregroundStyle="tertiaryLabel">
          {heavenlyStem}
          {earthlyBranch}
        </Text>

        <Spacer />

        <Text foregroundStyle="tertiaryLabel">{changsheng12}</Text>
      </HStack>

      <HStack alignment={"bottom"}>
        {isBodyPalace ? (
          <Text
            fontWeight={"medium"}
            background={"systemRed"}
            foregroundStyle={"systemBackground"}
            padding={{ top: -1, bottom: -1 }}
            {...highlightContainer}>
            {name}
          </Text>
        ) : (
          <Text bold foregroundStyle={"secondaryLabel"}>
            {name}
          </Text>
        )}

        <Spacer />

        <Text
          font={globalFontSize}
          foregroundStyle="systemGreen"
          padding={{ leading: -8, trailing: -8 }}
          fontWidth={"compressed"}>
          {decadal.range[0]}-{decadal.range[1]}
        </Text>

        <Spacer />

        <Text foregroundStyle="secondaryLabel" fontWeight={"medium"}>
          {boshi12}
        </Text>
      </HStack>
    </VStack>
  );
}

const brightnessColor = {
  庙: "systemOrange",
  旺: "systemBrown",
  得: "systemGray",
  利: "systemGray",
  平: "systemGray",
  不: "systemGray",
  陷: "systemRed",
} as any;

const mutagenColor = {
  科: "systemGreen",
  权: "systemBlue",
  禄: "systemRed",
  忌: "systemYellow",
} as any;

function MajorStarView({ stars, nameColor }: { stars: any[]; nameColor: Color }) {
  return (
    <>
      {stars.map((s) => (
        <HStack spacing={1}>
          {/* 名称 */}
          <Text foregroundStyle={nameColor}>{s.name}</Text>

          {/* 亮度 */}
          {s.brightness ? (
            <Text foregroundStyle={brightnessColor[s.brightness]}>{s.brightness}</Text>
          ) : null}

          {/* 四化 */}
          {s.mutagen ? (
            <Text
              padding={{ top: -1, bottom: -1 }}
              foregroundStyle={"systemBackground"}
              background={mutagenColor[s.mutagen]}
              {...highlightContainer}>
              {s.mutagen}
            </Text>
          ) : null}
        </HStack>
      ))}
    </>
  );
}
