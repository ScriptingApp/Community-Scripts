import { HStack, Text } from "scripting"
import type { VirtualNode } from "scripting"
import type { StoreAccount } from "../../../accounts/types"
import { useTheme } from "../../../theme"

// 数量由 Surge 返回；旧接口没有统计时明确待确认，页面不自行判断构建是否过期。
export const AccountAppCounts = ({ account }: { account: StoreAccount }): VirtualNode => {
  const theme = useTheme()
  const counts = account.appCounts ?? { unexpired: 0, expired: 0, unknown: account.appCount }
  return <HStack spacing={8} frame={{ minWidth: 0, maxWidth: Infinity, alignment: "leading" }} foregroundStyle={theme.textSecondary}>
    <Text font={{ name: "PingFangSC-Regular", size: 11 }} contentTransition="numericText" lineLimit={1} minScaleFactor={0.85}>测试 {counts.unexpired}</Text>
    <Text font={10} accessibilityHidden>·</Text>
    <Text font={{ name: "PingFangSC-Regular", size: 11 }} contentTransition="numericText" lineLimit={1} minScaleFactor={0.85}>过期 {counts.expired}</Text>
    {counts.unknown > 0 ? <Text font={{ name: "PingFangSC-Regular", size: 11 }} contentTransition="numericText" lineLimit={1} minScaleFactor={0.85}>待确认 {counts.unknown}</Text> : null}
  </HStack>
}
