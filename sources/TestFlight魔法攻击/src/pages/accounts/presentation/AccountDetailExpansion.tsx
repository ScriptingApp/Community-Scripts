import { ScrollView, Text, VStack, ZStack, useEffect, useMemo, useRef, useState } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import { useBusState } from "../../../hooks/useBusState"
import { animateState } from "../../../hooks/animateState"
import { useStableAction } from "../../../hooks/useStableAction"
import { cardExpansionFeedback } from "../../../feedback"
import { accountCardAnimation } from "../../../motion"
import { useTheme } from "../../../theme"
import { AccountExpansion, type AccountExpansionProps } from "./AccountExpansion"
import { AccountDetail } from "../AccountDetails/AccountDetail"
import { AccountSummary } from "../AccountCard/AccountSummary"
import { AccountDeleteConfirmation } from "../AccountDetails/AccountDeleteConfirmation"
import { deleteAccountFrame, detailFrame } from "./geometry"
import { accountIdentity } from "./presentation"
import { useMeasuredCardHeight } from "./useMeasuredCardHeight"

type Props = Omit<AccountExpansionProps, "target" | "summary" | "children"> & { id: string; model: AccountsModel; wide: boolean }
// 两份内容常驻同一张纸面；只改变目标几何与可交互面，不新建弹窗或蒙层。
export const AccountDetailExpansion = ({ id, model, wide, bindClose, ...props }: Props): VirtualNode | null => {
  const { account, operation, error } = useBusState(model.account(id))
  const [confirming, setConfirming] = useState(false)
  const [confirmationHeight, updateConfirmationHeight] = useMeasuredCardHeight(300)
  const collapse = useRef<() => void>(() => {}), theme = useTheme()
  const detail = detailFrame(props.viewport), confirmation = deleteAccountFrame(props.viewport, confirmationHeight)
  const target = confirming ? confirmation : detail
  const changeConfirmation = useStableAction((next: boolean): void => {
    if (next && !confirming) cardExpansionFeedback()
    void withAnimation(accountCardAnimation(), () => { setConfirming(next); model.dismissError(id) })
  })
  const dismiss = useStableAction((): void => {
    if (confirming) { changeConfirmation(false); return }
    collapse.current()
  })
  bindClose(dismiss)
  useEffect(() => {
    if (account) return
    // 删除后没有源卡片可回缩，由当前浮层释放蒙层与点击锁。
    animateState(props.onClosed)
  }, [account])
  // 确认模式和实测高度只改变容器几何，保留详情、滚动列表与回缩摘要的节点身份。
  const summary = useMemo(() => account ? <AccountSummary decorated={false} account={account} wide={wide} operation={operation} progress={model.progress} /> : null,
    [account, wide, operation, model.progress])
  const detailContent = useMemo(() => account ? <AccountDetail account={account} operation={operation} progress={model.progress} close={dismiss}
    refresh={() => { void model.operate(id, "refreshing") }} remove={() => changeConfirmation(true)} /> : null,
  [account, operation, model, id, dismiss, changeConfirmation])
  if (!account) return null
  return <AccountExpansion {...props} target={target}
    summary={summary!}
    bindClose={close => { collapse.current = close }}>
    <ZStack alignment="topLeading" frame={{ width: target.width, height: target.height, alignment: "topLeading" }}>
      <VStack spacing={0} frame={{ width: detail.width, height: detail.height }}
        opacity={confirming ? 0 : 1} allowsHitTesting={!confirming} accessibilityHidden={confirming}>
        {detailContent}
        {error ? <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.statusDanger} padding={16}>{error}</Text> : null}
      </VStack>
      <ScrollView clipped frame={{ width: confirmation.width, height: confirmation.height }}
        opacity={confirming ? 1 : 0} allowsHitTesting={confirming} accessibilityHidden={!confirming}>
          <AccountDeleteConfirmation appleId={accountIdentity(account)} cancel={() => changeConfirmation(false)} onHeight={updateConfirmationHeight}
            deleting={operation === "deleting"} error={error}
            confirm={() => { void model.operate(account.id, "deleting") }} />
      </ScrollView>
    </ZStack>
  </AccountExpansion>
}
