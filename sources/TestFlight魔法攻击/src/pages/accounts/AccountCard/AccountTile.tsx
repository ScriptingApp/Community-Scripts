import { VStack, useMemo } from "scripting"
import type { VirtualNode, Rect } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import { useBusState } from "../../../hooks/useBusState"
import { CardSource, type CardOrigin } from "../presentation/CardSource"
import { AccountSummary } from "./AccountSummary"
import { accountIdentity } from "../presentation/presentation"
import { selectStateSource, type StateSource } from "../../../shared/EventBus"
import { idleSelectionItem, type AccountSelection, type SelectionItem } from "../selection/controller"
import { AccountArrivalBorder } from "./AccountArrivalBorder"

type Props = { id: string; model: AccountsModel; wide: boolean; hidden: boolean; hiddenSource?: StateSource<boolean>; arrivalSource?: StateSource<boolean>; open: (id: string, origin: CardOrigin) => void; selection?: AccountSelection; onFrame?: (frame: Rect) => void }
export const AccountTile = ({ id, model, wide, hidden, hiddenSource, arrivalSource, open, selection, onFrame }: Props): VirtualNode | null => {
  const source = useMemo(() => selectStateSource(model.account(id), entry => ({ account: entry.account, operation: entry.operation }),
    (previous, next) => previous.account === next.account && previous.operation === next.operation), [model, id])
  const { account, operation } = useBusState(source)
  const item = selection?.item(id) ?? idleSelectionItem
  if (!account) return null
  return <AccountCardInteraction accountId={id} identity={accountIdentity(account)} hidden={hidden} hiddenSource={hiddenSource} selection={selection} source={item} open={open} onFrame={onFrame}>
    <VStack spacing={0} overlay={<AccountArrivalBorder source={arrivalSource} />}>
      <AccountSummary account={account} wide={wide} operation={operation} progress={model.progress} selection={item} />
    </VStack>
  </AccountCardInteraction>
}

// 外壳不订阅编辑状态；事件发生时读取 bus，避免原生 Button 重建整张卡片。
const AccountCardInteraction = ({ accountId, identity, hidden, hiddenSource, selection, source, open, children, onFrame }: {
 accountId: string; identity: string; hidden: boolean; hiddenSource?: StateSource<boolean>; selection?: AccountSelection; source: StateSource<SelectionItem>;
 open: (id: string, origin: CardOrigin) => void; children: VirtualNode; onFrame?: (frame: Rect) => void
}): VirtualNode => {
 return <CardSource hidden={hidden} hiddenSource={hiddenSource} onFrame={onFrame}
   label={`账号 ${identity}，点按查看或选择`}
   open={origin => { if (source.read().editing) selection?.toggle(accountId); else open(accountId, origin) }}>
   {children}
 </CardSource>
}
