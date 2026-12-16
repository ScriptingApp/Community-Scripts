import { HStack, Image, RoundedRectangle, ScrollView, Text, VStack } from "scripting"
import { LoginForm, type LoginFormProps } from "./LoginFormView/LoginForm"
import { loginButtonForeground } from "./LoginFormView/styles"
import { tr } from "../../../localization"

type GlassLoginViewProps = LoginFormProps & {
  title?: string
  sharedScroll?: boolean
}

export default function GlassLoginView({
  title = tr("登录 Apple 账号"), sharedScroll = false, ...form
}: GlassLoginViewProps) {
  const content = (
    <VStack spacing={22} frame={{ maxWidth: Device.isiOSAppOnMac ? 432 : 480 }}
      padding={{ horizontal: 24, top: sharedScroll && !Device.isiOSAppOnMac ? 40 : 24, bottom: 28 }}>
      <HStack spacing={12} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        <Image systemName="person.crop.circle" font={23} foregroundStyle={loginButtonForeground}
          frame={{ width: 44, height: 44 }}
          background={<RoundedRectangle cornerRadius={13}
            fill={{ light: "rgba(44,125,202,0.14)", dark: "rgba(126,190,245,0.20)" }} />}
          accessibilityHidden />
        <Text font="title3" fontWeight="semibold">{title}</Text>
      </HStack>
      <LoginForm {...form} />
    </VStack>
  )
  return sharedScroll ? content : (
    <ScrollView frame={{ maxWidth: "infinity", maxHeight: "infinity" }} scrollDismissesKeyboard="interactively">
      {content}
    </ScrollView>
  )
}
