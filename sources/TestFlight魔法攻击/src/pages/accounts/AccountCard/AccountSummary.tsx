import type { AccountProgressSource } from "../../../accounts/progress"
import { VStack, HStack, Text, Spacer, Image, Rectangle } from "scripting"
import type { VirtualNode } from "scripting"
import type { StoreAccount, AccountOperation } from "../../../accounts/types"
import { useTheme } from "../../../theme"
import { Monogram, AccountStatus } from "./AccountElements"
import { accountIdentity, accountTitle, accountUpdated } from "../presentation/presentation"
import { AccountAppCounts } from "./AccountAppCounts"
import { accountCardHeight } from "../presentation/geometry"
import type { StateSource } from "../../../shared/EventBus"
import type { SelectionItem } from "../selection/controller"
import { AccountSelectionSurface } from "../selection/AccountSelectionSurface"
import { SelectionSymbol } from "../selection/SelectionSymbol"
import { AccountPaperSurface } from "./AccountPaperSurface"

// 列表与浮层使用同一份摘要，回缩交接时不切换另一种内容。
export const AccountSummary = ({ account, wide, operation, progress, decorated = true, editing = false, selected = false, selection }: { account: StoreAccount; wide: boolean; operation?: AccountOperation; progress?: AccountProgressSource; decorated?: boolean; editing?: boolean; selected?: boolean; selection?: StateSource<SelectionItem> }): VirtualNode => {
  const theme = useTheme()
  return <VStack alignment="leading" spacing={0} padding={20} frame={{ maxWidth: Infinity, height: accountCardHeight(wide) }}
        background={decorated && selection ? <AccountSelectionSurface source={selection} /> : decorated ? <AccountPaperSurface selected={selected} /> : undefined}
        contentShape={{ type: "rect", cornerRadius: 24 }}>
        {wide ? <HStack><Monogram account={account} /><Spacer /><SelectionSymbol editing={editing} selected={selected} source={selection} /></HStack> : null}
        <HStack spacing={12} padding={{ top: wide ? 16 : 0 }}>
          {!wide ? <Monogram account={account} /> : null}
          <VStack alignment="leading" spacing={5} frame={{ minWidth: 0, maxWidth: Infinity, alignment: "leading" }}>
            <Text font={{ name: "PingFangSC-Regular", size: 15 }} contentTransition="opacity">{accountTitle(account)}</Text>
            <Text font={{ name: "Menlo-Regular", size: 11 }} foregroundStyle={theme.textSecondary} lineLimit={2} minScaleFactor={0.85}>{accountIdentity(account)}</Text>
          </VStack>
          {!wide ? <SelectionSymbol editing={editing} selected={selected} source={selection} /> : null}
        </HStack>
        <Spacer minLength={12} />
        <HStack spacing={8} foregroundStyle={theme.textSecondary}>
          <Text contentTransition="opacity" font={{ name: "Menlo-Regular", size: 10 }}>{account.region?.code ?? "—"}</Text>
          <Rectangle fill={theme.border} frame={{ width: 1, height: 12 }} />
          <AccountAppCounts account={account} />
        </HStack>
        <HStack spacing={5} padding={{ top: 12 }} foregroundStyle={theme.textSecondary}>
          <Image systemName="clock" font={10} accessibilityHidden />
          <Text font={{ name: "PingFangSC-Regular", size: 10 }} contentTransition="opacity" lineLimit={1} minScaleFactor={0.85}>{account.updatedAt ? `刷新于 ${accountUpdated(account.updatedAt)}` : "尚未刷新"}</Text>
          <Spacer minLength={4} />
          <AccountStatus account={account} operation={operation} progress={progress} />
        </HStack>
      </VStack>
}
