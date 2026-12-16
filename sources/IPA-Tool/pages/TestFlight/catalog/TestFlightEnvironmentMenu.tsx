import { Button, HStack, Image, Menu, Text } from "scripting"
import { GlassBadge, getGlassBadgeTokens } from "../../../components/GlassBadge"
import { showAlert } from "../../../localization/feedback"
import type { TestFlightEnvironment } from "../../../types/TestFlightEnvironment"
import { setTestFlightPreferences, useTestFlightDownloadEnvironment } from "../../../hooks/useTestFlightPreferences"

const tint = getGlassBadgeTokens("slate").tint
const environments: { id: TestFlightEnvironment; title: string; icon: string }[] = [
  { id: "default", title: "", icon: "shippingbox" },
  { id: "iphone", title: "iPhone", icon: "iphone" },
  { id: "ipad", title: "iPad", icon: "ipad" },
  { id: "mac", title: "Mac", icon: "laptopcomputer" },
]

export default function TestFlightEnvironmentMenu({ title, defaultTitle, saveError }: {
  title: string
  defaultTitle: string
  saveError: string
}) {
  const environment = useTestFlightDownloadEnvironment()
  const selected = environments.find(option => option.id === environment) ?? environments[0]
  const selectedTitle = selected.title || defaultTitle
  const select = (next: TestFlightEnvironment) => {
    if (next !== environment && !setTestFlightPreferences({ environment: next })) void showAlert({ message: saveError })
  }
  return (
    <Menu accessibilityLabel={title} accessibilityValue={selectedTitle} menuIndicator="hidden" tint={tint}
      label={
        <HStack frame={{ minWidth: 44, minHeight: 44 }} contentShape="rect">
          <GlassBadge style="slate">
            <HStack spacing={5} font="footnote" fontWeight="medium" foregroundStyle={tint}>
              <Image systemName={selected.icon} accessibilityHidden />
              {Device.isiPhone ? null : <Text lineLimit={1}>{selectedTitle}</Text>}
              <Image systemName="chevron.down" font="caption2" accessibilityHidden />
            </HStack>
          </GlassBadge>
        </HStack>
      }>
      {environments.map(option => (
        <Button key={option.id} title={option.title || defaultTitle}
          systemImage={option.id === environment ? "checkmark" : option.icon} action={() => select(option.id)} />
      ))}
    </Menu>
  )
}
