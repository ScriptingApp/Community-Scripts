import { VStack, HStack, Text, Image, ProgressView, useState, useRef, useEffect, useMemo } from "scripting"
import type { VirtualNode } from "scripting"
import type { LoginVerification } from "../../../accounts/login/verificationState"
import { useTheme } from "../../../theme"
import { AccountButton } from "../AccountActions/AccountActions"
import { VerificationSubmit } from "./LoginSubmit"
import { useLoginCountdown } from "./useLoginCountdown"
import { LoginField } from "./LoginField"
import type { LoginFocus } from "./loginFocus"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { useStableAction } from "../../../hooks/useStableAction"
import { useBusState } from "../../../hooks/useBusState"
import { accountCardAnimation } from "../../../motion"
import { selectStateSource } from "../../../shared/EventBus"

const animateVerificationState = (change: () => void): void => { void withAnimation(accountCardAnimation(), change) }

export const AccountVerification = ({ verification, close, focus }: { verification: LoginVerification; close: () => void; focus?: LoginFocus }): VirtualNode => {
  const kindSource = useMemo(() => selectStateSource(verification.source, state => state.kind), [verification])
  const kind = useBusState(kindSource, animateVerificationState)
  const theme = useTheme(), [code, setCode] = useState(() => verification.readCode())
  const confirm = kind === "confirm", checking = kind === "checking"
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>()
  useEffect(() => () => { clearTimeout(pending.current); pending.current = undefined }, [verification])
  const submit = useStableAction((): void => {
    if (checking || pending.current !== undefined) return
    focus?.blur()
    const task = scheduleUI(() => {
      if (pending.current !== task) return
      pending.current = undefined
      verification.submit(code)
    })
    pending.current = task
  })
  const actions = useMemo(() => <HStack key="verification-actions" transition={Transition.identity()} spacing={10} padding={{ top: 6 }}>
    <AccountButton key="cancel" title="取消" variant="neutral" action={close} />
    <VerificationSubmit key="submit" verification={verification} action={submit} />
  </HStack>, [verification, close, submit])
  return <VStack key="verification" transition={Transition.opacity()} alignment="leading" spacing={14} padding={{ top: 12 }} frame={{ maxWidth: Infinity, alignment: "leading" }}>
    <VStack alignment="leading" spacing={8} frame={{ maxWidth: Infinity, alignment: "leading" }}>
      <HStack spacing={8}>
        <Image systemName="lock.shield" font={16} foregroundStyle={theme.textAccent} accessibilityHidden />
        <Text font={{ name: "PingFangSC-Medium", size: 15 }} foregroundStyle={theme.textPrimary}>{confirm ? "已收到验证码？" : "验证码"}</Text>
      </HStack>
      <Text font={{ name: "PingFangSC-Regular", size: 13 }} foregroundStyle={theme.textSecondary} lineSpacing={4}>
        {confirm ? "在受信任设备收到后，继续填写验证码。未收到可返回检查账号与密码。" : "输入受信任设备上显示的验证码，继续登录。"}
      </Text>
    </VStack>
    {!confirm ? <LoginField title="验证码" label="验证码" code value={code} focus={focus} disabled={checking} onChanged={value => { verification.updateCode(value); setCode(value) }} /> : null}
    <VerificationFeedback verification={verification} />
    {actions}
  </VStack>
}

// 进度与错误共用同一行文字，避免两个独立淡出快照在同一位置重叠。
const VerificationFeedback = ({ verification }: { verification: LoginVerification }): VirtualNode | null => {
  const theme = useTheme(), state = useBusState(verification.source, animateVerificationState)
  const checking = state.kind === "checking", seconds = useLoginCountdown(!checking && state.error ? state.retryAt ?? 0 : 0)
  const suffix = state.retryAt ? seconds > 0 ? `（${seconds} 秒后可重试）` : "（可以重试了）" : ""
  if (!checking && !state.error) return null
  return <HStack key="verification-feedback" transition={Transition.identity()} alignment="top" spacing={checking ? 8 : 0}>
    <ProgressView progressViewStyle="circular" controlSize="small" tint={theme.accent}
      frame={{ width: checking ? 16 : 0 }} opacity={checking ? 1 : 0} accessibilityHidden={!checking} />
    <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={checking ? theme.textSecondary : theme.statusDanger}
      contentTransition={state.retryAt && !checking ? "numericText" : "identity"}>
      {checking ? "正在验证并连接中转…" : state.error + suffix}
    </Text>
  </HStack>
}
