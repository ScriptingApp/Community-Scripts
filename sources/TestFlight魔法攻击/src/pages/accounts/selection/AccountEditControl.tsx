import { Button, HStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useBusState } from "../../../hooks/useBusState"
import type { AccountSelection } from "./controller"
import { SelectionSymbol } from "./SelectionSymbol"

// 编辑按钮独立订阅；搜索框和列表不随编辑状态刷新。
export const AccountEditControl = ({ selection, empty }: { selection: AccountSelection; empty: boolean }): VirtualNode => {
 const editing = useBusState(selection.editing), busy = useBusState(selection.busy)
 return <Button action={() => { if (selection.editing.read()) selection.leave(); else selection.enter() }} disabled={busy || empty}
   buttonStyle="plain" accessibilityLabel={editing ? "完成编辑" : "编辑账号"}>
   <HStack frame={{ width: 44, height: 44 }} contentShape="rect"><SelectionSymbol control editing={editing} /></HStack>
 </Button>
}
