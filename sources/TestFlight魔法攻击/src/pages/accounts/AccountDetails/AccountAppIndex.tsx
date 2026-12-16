import { Button, VStack, HStack, ScrollView, Text, Spacer, Circle, RoundedRectangle, useEffect, useMemo, useRef, useState } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountApp, AppExpirationState, StoreAccount, AccountOperation } from "../../../accounts/types"
import { useTheme } from "../../../theme"
import { animateState } from "../../../hooks/animateState"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { useStableAction } from "../../../hooks/useStableAction"
import { accountSelectionFeedback } from "../../../feedback"
import { AccountAppList } from "./AccountAppList"

const groups: { state: AppExpirationState; title: string }[] = [
  { state: "unexpired", title: "测试中" }, { state: "expired", title: "已过期" }, { state: "unknown", title: "状态未知" },
]
// 分类只属于这个索引区，切换不进入详情宿主或账号集合。统计仍直接采用中转值。
export const AccountAppIndex = ({ account, operation }: { account: StoreAccount; operation?: AccountOperation }): VirtualNode => {
  const theme = useTheme()
  const [selected, setSelected] = useState<AppExpirationState>("unexpired")
  const task = useRef<ReturnType<typeof setTimeout> | undefined>()
  useEffect(() => () => clearTimeout(task.current), [])
  const grouped = useMemo(() => {
    const result: Record<AppExpirationState, AccountApp[]> = { unexpired: [], expired: [], unknown: [] }
    for (const app of account.apps) result[app.expirationState ?? "unknown"].push(app)
    return result
  }, [account.apps])
  const counts = account.appCounts ?? { unexpired: 0, expired: 0, unknown: account.appCount }
  const showUnknown = counts.unknown > 0 || grouped.unknown.length > 0
  const filter = selected === "unknown" && !showUnknown ? "unexpired" : selected
  const choose = useStableAction((next: AppExpirationState): void => {
    clearTimeout(task.current)
    if (next === filter) return
    accountSelectionFeedback()
    task.current = scheduleUI(() => animateState(() => setSelected(next)))
  })
  return <VStack spacing={0} frame={{ maxWidth: Infinity, maxHeight: Infinity }}>
    <HStack spacing={8} padding={{ horizontal: 24, top: 16, bottom: 14 }}>
      {groups.filter(group => group.state !== "unknown" || showUnknown).map(group => {
        const active = filter === group.state
        return <Button key={group.state} action={() => choose(group.state)} buttonStyle="plain"
          accessibilityLabel={`${group.title}，${counts[group.state]} 个 App`} accessibilityAddTraits={active ? "isSelected" : []}>
          <VStack alignment="leading" spacing={5} padding={{ horizontal: 14, vertical: 12 }} frame={{ minWidth: 0, maxWidth: Infinity, minHeight: 88, alignment: "leading" }}
            background={{ style: active ? theme.surfaceRecessed : theme.surface, shape: { type: "rect", cornerRadius: 14 } }}
            overlay={<RoundedRectangle cornerRadius={14} stroke={active ? theme.textAccent : theme.border} allowsHitTesting={false} />}
            contentShape={{ type: "rect", cornerRadius: 14 }}>
            <HStack alignment="top" spacing={2}>
              <Text font={{ name: "Baskerville", size: showUnknown ? 30 : 35 }} foregroundStyle={active ? theme.textAccent : theme.textPrimary} contentTransition="numericText" lineLimit={1} minScaleFactor={0.7}>{counts[group.state]}</Text>
              <Spacer minLength={0} /><Circle fill={theme.accent} frame={{ width: 4, height: 4 }} opacity={active ? 1 : 0} accessibilityHidden />
            </HStack>
            <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary}>{group.title}</Text>
          </VStack>
        </Button>
      })}
    </HStack>
    <HStack padding={{ horizontal: 24, bottom: 6 }} foregroundStyle={theme.textSecondary}>
      <Text font={{ name: "PingFangSC-Regular", size: 11 }} accessibilityAddTraits="isHeader">App 目录</Text><Spacer />
      <Text font={{ name: "Menlo-Regular", size: 10 }} contentTransition="numericText">共 {account.appCount} 项</Text>
    </HStack>
    <ScrollView key={filter} frame={{ maxHeight: Infinity }} clipped>
      <AccountAppList apps={grouped[filter]} group={filter} hasApps={account.apps.length > 0} operation={operation} />
    </ScrollView>
  </VStack>
}
