import { HStack, VStack, Text, ProgressView } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountSyncStatus } from "../../../accounts/types"
import { useTheme } from "../../../theme"

export const AccountSync = ({ snapshot, detailed = false, fontSize = 11 }: { snapshot: AccountSyncStatus; detailed?: boolean; fontSize?: number }): VirtualNode => {
  const theme = useTheme(), failed = snapshot.state === "failed"
  const title = failed ? "拉取未完成" : detailed ? "正在拉取数据" : "正在拉取"
  if (!detailed) return <HStack spacing={6} foregroundStyle={failed ? theme.statusDanger : theme.textAccent}
    accessibilityElement="combine" accessibilityLabel={title}>
    {!failed ? <ProgressView progressViewStyle="circular" controlSize="mini" tint={theme.accent} frame={{ width: 12, height: 12 }} accessibilityHidden /> : null}
    <Text font={{ name: "PingFangSC-Regular", size: fontSize }} lineLimit={1}>{title}</Text>
  </HStack>
  return <VStack alignment="leading" spacing={12} frame={{ maxWidth: Infinity, alignment: "leading" }}>
    <HStack spacing={9} frame={{ maxWidth: Infinity, alignment: "leading" }}>
      {!failed ? <ProgressView progressViewStyle="circular" controlSize="small" tint={theme.accent} frame={{ width: 16, height: 16 }} accessibilityLabel="数据正在拉取，完成时间不确定" /> : null}
      <Text font={{ name: "PingFangSC-Regular", size: 15 }} foregroundStyle={failed ? theme.statusDanger : theme.textPrimary}>{title}</Text>
    </HStack>
    <Text font={{ name: "PingFangSC-Regular", size: 11 }} foregroundStyle={theme.textSecondary} lineSpacing={4}>
      {failed ? snapshot.message || "请稍后点击刷新数据重试。" : "可以收起，数据会继续更新。"}
    </Text>
  </VStack>
}
