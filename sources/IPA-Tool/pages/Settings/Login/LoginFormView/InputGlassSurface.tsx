import { EnvironmentValuesReader, Image, RoundedRectangle } from "scripting"
import { pageBackground } from "../../../../components/EditableGlassListPipeline/PageBackground"
import { getAccountGlass } from "../../accountGlass"

const capInsets = { top: 20, bottom: 20, leading: 20, trailing: 20 }

export const InputGlassSurface = ({ radius }: { radius: number }) => (
  <EnvironmentValuesReader keys={["colorScheme"]}>
    {({ colorScheme }) => {
      const dark = colorScheme === "dark"
      const image = getAccountGlass(dark)
      if (!image) return <RoundedRectangle cornerRadius={radius} fill={dark ? pageBackground.dark : pageBackground.light}
        allowsHitTesting={false} accessibilityHidden />
      return <Image image={image} resizable={{ capInsets }}
        clipShape={{ type: "rect", cornerRadius: radius, style: "continuous" }}
        allowsHitTesting={false} accessibilityHidden />
    }}
  </EnvironmentValuesReader>
)
