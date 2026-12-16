import { VStack, LazyVStack, HStack, Text, Rectangle, useMemo } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountApp, AppExpirationState, AccountOperation } from "../../../accounts/types"
import { useTheme } from "../../../theme"

type Props = { apps: AccountApp[]; group: AppExpirationState; hasApps: boolean; operation?: AccountOperation }
export const AccountAppList = ({ apps, group, hasApps, operation }: Props): VirtualNode => {
  const theme = useTheme()
  // 操作状态和刷新时间不改变行内容，原生惰性列表只接收当前分类。
  const content = useMemo(() => <LazyVStack spacing={0} padding={{ horizontal: 24, bottom: 16 }} frame={{ maxWidth: Infinity }}>
    {apps.map((app, index) => <VStack key={app.id} spacing={0}>
      <HStack spacing={10} frame={{ minHeight: 58 }}>
        <Text font={{ name: "Baskerville-Italic", size: 22 }} foregroundStyle={theme.accent} frame={{ width: 33, height: 33 }}
          background={{ style: theme.surfaceRecessed, shape: { type: "rect", cornerRadius: 10 } }} accessibilityHidden>{app.name?.[0] ?? "A"}</Text>
        <Text font={{ name: "PingFangSC-Regular", size: 13 }} lineLimit={2} frame={{ minWidth: 0, maxWidth: Infinity, alignment: "leading" }}>{app.name ?? "未提供名称"}</Text>
        <Text font={{ name: "Menlo-Regular", size: 10 }} contentTransition="opacity" foregroundStyle={theme.textSecondary} lineLimit={2} frame={{ maxWidth: 76, alignment: "trailing" }}>{app.version ?? "—"}</Text>
      </HStack>
      {index < apps.length - 1 ? <Rectangle fill={theme.border} frame={{ height: 0.5 }} accessibilityHidden /> : null}
    </VStack>)}
  </LazyVStack>, [apps, theme])
  if (apps.length) return content
  const title = hasApps ? `暂无${{ unexpired: "测试中", expired: "已过期", unknown: "状态未知" }[group]}的 App` : "暂无 App 信息"
  return <VStack spacing={14} padding={{ horizontal: 24, vertical: 40 }} frame={{ maxWidth: Infinity }}>
    <Text font={{ name: "Baskerville-Italic", size: 40 }} foregroundStyle={theme.textAccent} accessibilityHidden>∅</Text>
    <Text font={{ name: "PingFangSC-Regular", size: 15 }}>{title}</Text>
    <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary} lineSpacing={4} multilineTextAlignment="center">{operation === "refreshing" ? "正在拉取 App 列表…\n完成后会在这里显示。" : hasApps ? "切换分类，查看其他应用。" : "刷新数据后，这里会重新显示 App 列表。"}</Text>
  </VStack>
}
