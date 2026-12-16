import { useMemo } from "scripting"
import { selectStateSource, type StateSource } from "../../../shared/EventBus"
import type { VirtualNode } from "scripting"
import { useBusState } from "../../../hooks/useBusState"
import { AccountPaperSurface } from "../AccountCard/AccountPaperSurface"
import type { SelectionItem } from "./controller"

// 纸面、描边与光晕只消费本卡的选中值，内容和布局不参与勾选刷新。
export const AccountSelectionSurface = ({ source }: { source: StateSource<SelectionItem> }): VirtualNode => {
 const selectedSource = useMemo(() => selectStateSource(source, value => value.selected), [source])
 const selected = useBusState(selectedSource)
 return <AccountPaperSurface selected={selected} />
}
