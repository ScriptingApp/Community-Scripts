import { HStack, Image, Spacer, Text, TextField, useState } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import { useTheme } from "../../../theme"
import type { AccountSelection } from "./controller"
import { useBusState } from "../../../hooks/useBusState"
import { selectStateSource } from "../../../shared/EventBus"
import { AccountEditControl } from "./AccountEditControl"
import { typography } from "../../../typography"
import { AccountScanControl } from "../AccountCollection/AccountScanStatus"

export const AccountCollectionHeader = ({ selection, model, total, hasLoaded = true, wide, query, onQuery, contentWidth }: { selection: AccountSelection; model: AccountsModel; total: number; hasLoaded?: boolean; wide: boolean; query: string; onQuery: (query: string) => void; contentWidth: number }): VirtualNode => {
 const theme = useTheme()
 return <HStack spacing={wide ? 12 : 6}>
   {hasLoaded ? <CollectionCount selection={selection} total={total} /> : <Text font={typography.collectionLabel} foregroundStyle={theme.textSecondary}>账户</Text>}<Spacer minLength={0} />
   <AccountScanControl selection={selection} model={model} wide={wide} initial={!hasLoaded} />
   {wide ? <Image systemName="magnifyingglass" font={13} foregroundStyle={theme.textSecondary} /> : null}
   {wide ? <TextField title="搜索账号" value={query} onChanged={onQuery} foregroundStyle={theme.textPrimary} textFieldStyle="plain" font={{ name: "PingFangSC-Regular", size: 12 }} frame={{ width: Math.min(160, contentWidth * 0.28), height: 44 }} /> : null}
   {hasLoaded && total > 0 ? <AccountEditControl selection={selection} empty={!total} /> : null}
 </HStack>
}

// 计数独立订阅，勾选只更新这一小块，不把编辑状态传到列表或卡片外壳。
const CollectionCount = ({ selection, total }: { selection: AccountSelection; total: number }): VirtualNode => {
 const theme = useTheme(), editing = useBusState(selection.editing)
 const [countSource] = useState(() => selectStateSource(selection.controls, state => state.ids.length))
 const count = useBusState(countSource)
 // 保持同一个 Text 节点，以富文本区分字体，沿用原来的整体数字过渡。
 return <Text foregroundStyle={theme.textSecondary} contentTransition="numericText" lineLimit={1}
   accessibilityLabel={editing ? `已选择 ${count} 个，共 ${total} 个账户` : `共 ${total} 个账户`}
   styledText={{ content: [
     { content: editing ? "" : "账户 · ", font: typography.collectionLabel },
     { content: editing ? `${count} / ${total}` : `${total}`, font: typography.collectionCount },
   ] }} />
}
