import { Button, VStack, HStack, Text, Spacer, Image } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountProgressSource } from "../../../accounts/progress"
import type { StoreAccount, AccountOperation } from "../../../accounts/types"
import { useTheme } from "../../../theme"
import { PaperRule } from "../../../PaperElements"
import { Monogram, AccountStatus } from "../AccountCard/AccountElements"
import { AccountButton, CloseAccountButton } from "../AccountActions/AccountActions"
import { accountIdentity, accountTitle, accountUpdated } from "../presentation/presentation"
import { useAccountSync } from "./useAccountSync"
import { AccountSync } from "./AccountSync"
import { AccountAppIndex } from "./AccountAppIndex"

type Props = { account: StoreAccount; operation?: AccountOperation; progress?: AccountProgressSource; close: () => void; refresh: () => void; remove: () => void }
export const AccountDetail = ({ account, operation, progress, close, refresh, remove }: Props): VirtualNode => {
  const theme = useTheme()
  return <VStack spacing={0} foregroundStyle={theme.textPrimary} frame={{ maxWidth: Infinity, maxHeight: Infinity }}>
    <HStack alignment="top" spacing={12} padding={{ leading: 24, trailing: 16, top: 24, bottom: 16 }}>
      <Monogram account={account} />
      <VStack alignment="leading" spacing={5} frame={{ minWidth: 0, maxWidth: Infinity, alignment: "leading" }}>
        <Text font={{ name: "Baskerville", size: 24 }} accessibilityAddTraits="isHeader" contentTransition="opacity">{accountTitle(account)}</Text>
        <Text font={{ name: "Menlo-Regular", size: 12 }} foregroundStyle={theme.textSecondary} lineLimit={2} minScaleFactor={0.85}>{accountIdentity(account)}</Text>
      </VStack><CloseAccountButton action={close} />
    </HStack>
    <AccountDetailHealth account={account} operation={operation} progress={progress} />
    <VStack padding={{ horizontal: 24 }}><PaperRule crease /></VStack>
    <AccountAppIndex account={account} operation={operation} />
    <PaperRule crease />
    <HStack padding={{ horizontal: 24, top: 12 }}>
      <Text font={{ name: "PingFangSC-Regular", size: 11 }} foregroundStyle={theme.textSecondary}>最近更新</Text><Spacer />
      <Text font={{ name: "Menlo-Regular", size: 10 }} foregroundStyle={theme.textSecondary} contentTransition="opacity">{accountUpdated(account.updatedAt)}</Text>
    </HStack>
    <HStack spacing={10} padding={{ horizontal: 24, top: 12, bottom: 20 }}>
      <Button action={remove} buttonStyle="plain" disabled={!!operation} accessibilityLabel={operation === "deleting" ? "删除中" : "删除账号"}>
        <Image systemName="trash" font={16} foregroundStyle={theme.statusDanger} frame={{ width: 46, height: 46 }}
          background={{ style: theme.dangerWash, shape: { type: "rect", cornerRadius: 12 } }} contentShape={{ type: "rect", cornerRadius: 12 }} />
      </Button>
      <AccountButton title={operation === "refreshing" ? "刷新中" : "刷新数据"} symbol="arrow.clockwise" disabled={!!operation} action={refresh} />
    </HStack>
  </VStack>
}
// 任务通知只更新这段状态摘要；页眉、分类选择、列表和底部操作不订阅进度。
const AccountDetailHealth = ({ account, operation, progress }: Pick<Props, "account" | "operation" | "progress">): VirtualNode => {
  const theme = useTheme(), snapshot = useAccountSync(account.id, progress)
  const syncing = snapshot && snapshot.state !== "complete"
  const message = syncing ? snapshot.state === "failed" ? snapshot.message || "拉取未完成，现有数据已保留，可重试刷新。" : "可以收起，数据会继续更新。"
    : account.state === "expired" ? "登录已失效，已保存的 App 信息仍会保留。" : ""
  return <VStack alignment="leading" spacing={10} padding={{ horizontal: 24, bottom: 14 }} frame={{ maxWidth: Infinity, alignment: "leading" }}>
    <HStack spacing={8}>
      <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary}>商店地区</Text>
      <Text font={{ name: "Baskerville-Italic", size: 14 }} foregroundStyle={theme.textAccent}>{account.region?.code ?? "—"}</Text>
      <Text font={{ name: "PingFangSC-Regular", size: 12 }}>{account.region?.name ?? "待同步"}</Text><Spacer minLength={4} />
      {syncing ? <AccountSync snapshot={snapshot} fontSize={12} /> : <AccountStatus account={account} operation={operation} fontSize={12} />}
    </HStack>
    {message ? <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={snapshot?.state === "failed" || account.state === "expired" ? theme.statusDanger : theme.textSecondary} lineSpacing={4}>{message}</Text> : null}
  </VStack>
}
