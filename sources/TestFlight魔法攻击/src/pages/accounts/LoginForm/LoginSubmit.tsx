import type { VirtualNode } from "scripting"
import { AccountButton } from "../AccountActions/AccountActions"
import { useLoginCountdown } from "./useLoginCountdown"
import type { StateSource } from "../../../shared/EventBus"
import type { AccountFormState } from "../../../accounts/accountState"
import { useBusState } from "../../../hooks/useBusState"
import type { LoginVerification } from "../../../accounts/login/verificationState"
import { Button, HStack, Image, RoundedRectangle, Text, VStack, useMemo } from "scripting"
import { useTheme } from "../../../theme"
import { selectStateSource } from "../../../shared/EventBus"

const commitButtonState = (change: () => void): void => change()

// 点击即进入现有填码会话；不重发登录请求，也不增加确认步骤。
export const ContinueVerification = ({ source, action }: { source: StateSource<AccountFormState>; action: () => void }): VirtualNode | null => {
  const visibleSource = useMemo(() => selectStateSource(source, form => !form.adding && !!form.canContinueVerification), [source])
  const visible = useBusState(visibleSource, commitButtonState), theme = useTheme()
  if (!visible) return null
  return <Button action={action} buttonStyle="plain" accessibilityLabel="验证码，输入验证码继续登录" padding={{ top: 14 }}>
    <HStack spacing={12} padding={14} frame={{ maxWidth: Infinity, minHeight: 64, alignment: "leading" }}
      background={{ style: theme.accountSelectedSurface, shape: { type: "rect", cornerRadius: 14 } }}
      overlay={<RoundedRectangle cornerRadius={14} stroke={theme.accountSelectedBorder} allowsHitTesting={false} />}
      contentShape={{ type: "rect", cornerRadius: 14 }}>
      <Image systemName="lock.shield" font={20} foregroundStyle={theme.textAccent} frame={{ width: 24 }} accessibilityHidden />
      <VStack alignment="leading" spacing={4} frame={{ maxWidth: Infinity, alignment: "leading" }}>
        <Text font={{ name: "PingFangSC-Medium", size: 14 }} foregroundStyle={theme.textPrimary}>验证码</Text>
        <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary}>已收到验证码？直接填写并继续</Text>
      </VStack>
      <Image systemName="chevron.right" font={12} foregroundStyle={theme.textAccent} accessibilityHidden />
    </HStack>
  </Button>
}

// 请求状态只在按钮内部消费；表单高度变化不重建按钮行。
export const AddAccountSubmit = ({ source, action }: { source: StateSource<AccountFormState>; action: () => void }): VirtualNode => {
  const form = useBusState(source, commitButtonState)
  return <LoginSubmit title={form.adding ? "登录中" : form.error ? "重新登录" : "添加账号"} symbol={form.error ? "arrow.clockwise" : "plus"}
    action={action} disabled={form.adding} retryAt={form.retryAt} enforceWait />
}

export const VerificationSubmit = ({ verification, action }: { verification: LoginVerification; action: () => void }): VirtualNode => {
  const state = useBusState(verification.source, commitButtonState)
  return state.kind === "confirm"
    ? <AccountButton title="继续验证" variant="primary" animatedTitle={false} action={verification.confirmReceived} />
    : <LoginSubmit title={state.kind === "checking" ? "验证中" : state.error ? "再次验证" : "验证并继续"}
      action={action} disabled={state.kind === "checking"} retryAt={state.retryAt} enforceWait />
}

export const LoginSubmit = ({ title, action, retryAt = 0, enforceWait = false, disabled = false, symbol }: {
  title: string; action: () => void; retryAt?: number; enforceWait?: boolean; disabled?: boolean; symbol?: string
}): VirtualNode => {
  const seconds = useLoginCountdown(enforceWait ? retryAt : 0)
  return <AccountButton title={title} symbol={symbol} variant="primary" animatedTitle={false} disabled={disabled || enforceWait && seconds > 0}
    action={() => { if (!disabled && (!enforceWait || Date.now() >= retryAt)) action() }} />
}
