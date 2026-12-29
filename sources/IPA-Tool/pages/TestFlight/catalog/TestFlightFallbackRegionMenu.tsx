import { Button, HStack, Image, Menu, Text } from "scripting"
import { GlassBadge, getGlassBadgeTokens } from "../../../components/GlassBadge"
import { showAlert } from "../../../localization/feedback"
import { setTestFlightPreferences, useTestFlightFallbackRegion } from "../../../hooks/useTestFlightPreferences"

const tint = getGlassBadgeTokens("slate").tint

export default function TestFlightFallbackRegionMenu({ options, title, disabledTitle, saveError }: {
  options: { code: string; title: string }[]
  title: string
  disabledTitle: string
  saveError: string
}) {
  const region = useTestFlightFallbackRegion()
  const select = (fallbackRegion: string | null) => {
    if (region === fallbackRegion) return
    if (!setTestFlightPreferences({ fallbackRegion })) void showAlert({ message: saveError })
  }

  return (
    <Menu
      accessibilityLabel={title}
      accessibilityValue={region ? options.find(option => option.code === region)?.title ?? region : disabledTitle}
      menuIndicator="hidden"
      tint={tint}
      label={
        <HStack frame={{ minWidth: 44, height: 44 }} contentShape="rect">
          <GlassBadge style="slate">
            <HStack spacing={4} font="footnote" fontWeight="medium" foregroundStyle={tint} fixedSize>
              <Text lineLimit={1}>{region ?? "—"}</Text>
              <Image systemName="chevron.down" font="caption2" accessibilityHidden />
            </HStack>
          </GlassBadge>
        </HStack>
      }
    >
      <Button title={disabledTitle} systemImage={region === null ? "checkmark" : "minus.circle"}
        action={() => select(null)} />
      {options.map(({ code, title }) => (
        <Button key={code} title={title} systemImage={code === region ? "checkmark" : undefined}
          action={() => select(code)} />
      ))}
    </Menu>
  )
}
