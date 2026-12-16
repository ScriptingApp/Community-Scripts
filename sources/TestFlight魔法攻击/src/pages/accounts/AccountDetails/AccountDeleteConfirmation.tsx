import type { VirtualNode } from "scripting"
import { AccountConfirmation } from "../AccountConfirmation/AccountConfirmation"

export const AccountDeleteConfirmation = ({ appleId, cancel, confirm, deleting = false, error = "", onHeight }: { appleId: string; cancel: () => void; confirm: () => void; deleting?: boolean; error?: string; onHeight?: (height: number) => void }): VirtualNode =>
 <AccountConfirmation title="删除这个账号？" identity={appleId} gap={20} inset={25} onHeight={onHeight}
   message={"移除该账号及其在中转服务上的全部上下文与 App 列表。\n删除后，账号卡片也会从列表中移除。"}
   error={error} animateError cancel={{ title: "取消", symbol: "xmark", action: cancel }}
   confirm={{ title: deleting ? "删除中" : "删除账号", symbol: "trash", disabled: deleting, action: confirm }} />
