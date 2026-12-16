import type { Rect, VirtualNode } from "scripting"
import { MeasuredSource, type MeasuredOrigin } from "../../../components/MeasuredSource"
import { useBusState } from "../../../hooks/useBusState"
import { createStateSource, type StateSource } from "../../../shared/EventBus"
import { accountSpace } from "./geometry"
const idle = createStateSource(false)
const commit = (change: () => void): void => change()
export type CardOrigin = MeasuredOrigin
export const CardSource = ({ children, hidden, hiddenSource, label, open, disabled = false, selected, onFrame }: {
  children: VirtualNode; hidden: boolean; hiddenSource?: StateSource<boolean>; label: string
  open: (origin: CardOrigin) => void; disabled?: boolean; selected?: boolean; onFrame?: (frame: Rect) => void
}): VirtualNode => {
  const sourceHidden = useBusState(hiddenSource ?? idle, commit)
  return <MeasuredSource space={accountSpace} hidden={hidden || sourceHidden} label={label} onActivate={open}
    disabled={disabled} accessibilityValue={selected === undefined ? undefined : selected ? "已选择" : "未选择"} onFrame={onFrame}>{children}</MeasuredSource>
}
