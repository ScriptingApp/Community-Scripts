import { WorkspaceRegion } from "../../../app/navigation/WorkspaceRegion"
import { VStack, ScrollView, Text, Spacer, ZStack, Ellipse, Circle } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../../theme"
import { PaperBrand } from "../../../PaperElements"
import { WorkspaceNav } from "../../../app/navigation/WorkspaceNav"
import type { WorkspaceNavigation } from "../../../app/navigation/workspaceRoute"

export const AccountsBrand = ({ wide }: { wide: boolean }): VirtualNode => <PaperBrand wide={wide} title="Accounts" subtitle="让不同商店的账号，各就其位。" />
export const AccountsSidebar = ({ width, inset, navigation }: { width: number; inset: number; navigation: WorkspaceNavigation }): VirtualNode => {
  const theme = useTheme()
  const content = <VStack alignment="leading" spacing={0} padding={{ horizontal: inset, top: 32, bottom: 28 }} frame={{ width, maxHeight: Infinity }}>
    <ScrollView clipped><VStack alignment="leading" spacing={28}>
      <AccountsBrand wide />
      <WorkspaceNav {...navigation} width={width - inset * 2} />
      <ZStack frame={{ width: 105, height: 105 }} rotationEffect={-14} accessibilityHidden>
        <Ellipse stroke={theme.border} frame={{ width: 105, height: 68 }} />
        <Ellipse stroke={theme.border} frame={{ width: 105, height: 68 }} rotationEffect={72} />
        <Circle fill={theme.accent} frame={{ width: 6, height: 6 }} offset={{ x: 36, y: -29 }} />
        <Text font={{ name: "Baskerville-Italic", size: 57 }} foregroundStyle={theme.accent}>@</Text>
      </ZStack>
      <Text font={{ name: "PingFangSC-Regular", size: 23 }} lineSpacing={8}>{"不同的商店，\n各自安放。"}</Text>
      <Text font={{ name: "PingFangSC-Regular", size: 11 }} lineSpacing={6} foregroundStyle={theme.textSecondary}>{"你的 Apple ID 与商店数据，\n在这里有序收藏。"}</Text>
    </VStack></ScrollView>
    <Spacer minLength={28} />
    <Text font={{ name: "Menlo-Regular", size: 7 }} foregroundStyle={theme.textSecondary}>No. 002 / PERSONAL ACCOUNTS</Text>
    <Text font={{ name: "PingFangSC-Regular", size: 10 }} foregroundStyle={theme.textSecondary} padding={{ top: 8 }}>每个账号，都有自己的位置。</Text>
  </VStack>
 return <WorkspaceRegion navigation={navigation} section="accounts" width={width}>{content}</WorkspaceRegion>
}
