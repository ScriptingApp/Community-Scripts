import { VStack, HStack, Text, Spacer, GeometryReader, ScrollView, ProgressView, useState, useRef, useEffect, useMemo } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import type { LoginVerification } from "../../../accounts/login/verificationState"
import { AccountVerification } from "./AccountVerification"
import { useTheme } from "../../../theme"
import { animateState } from "../../../hooks/animateState"
import { ReportHeight } from "../../../layouts/ReportHeight"
import { AccountButton, CloseAccountButton } from "../AccountActions/AccountActions"
import { useBusState } from "../../../hooks/useBusState"
import { AddAccountSubmit, ContinueVerification } from "./LoginSubmit"
import { LoginFeedback } from "./LoginFeedback"
import { LoginField } from "./LoginField"
import { accountCardAnimation } from "../../../motion"
import type { LoginFocus } from "./loginFocus"
import { useStableAction } from "../../../hooks/useStableAction"
import { selectStateSource } from "../../../shared/EventBus"

const animateFormState = (change: () => void): void => { void withAnimation(accountCardAnimation(), change) }

export const AddAccount = ({ model, verification, close, maxHeight, wide = false, onHeight, authenticated, focus }: { model: AccountsModel; verification: LoginVerification; close: () => void; maxHeight: number; wide?: boolean; onHeight?: (height: number) => void; authenticated?: (id: string, refresh: Promise<boolean>) => void; focus?: LoginFocus }): VirtualNode => {
  const theme = useTheme(), [appleId, setAppleId] = useState(""), [password, setPassword] = useState(""), [error, setError] = useState("")
  // 一次提交驱动自然布局；按钮不拥有自己的位移／延迟动画。
  const form = useBusState(model.form, animateFormState)
  const waitingSource = useMemo(() => selectStateSource(verification.source, value => value.kind !== "idle"), [verification])
  const waiting = useBusState(waitingSource, animateFormState)
  const alive = useRef(true), submitting = useRef(false)
  const retiring = useRef(false), lastContent = useRef<VirtualNode | null>(null)
  // 成功成卡时连同叶组件的显示快照一起冻结；实际验证会话仍正常取消和清理。
  const displayedVerification = useMemo(() => ({ ...verification, source: { ...verification.source,
    ...selectStateSource(verification.source, value => value, (previous, next) => retiring.current || Object.is(previous, next)),
  } }), [verification])
  const buttonSource = useMemo(() => selectStateSource(model.form, value => value,
    (previous, next) => retiring.current || Object.is(previous, next)), [model.form])
  const accept = useStableAction((id: string, refresh: Promise<boolean>): void => {
    retiring.current = true
    authenticated?.(id, refresh)
  })
  useEffect(() => () => { alive.current = false }, [])
  const submit = async (continueVerification = false): Promise<void> => {
    if (submitting.current) return
    if (continueVerification && !model.form.read().canContinueVerification) return
    if (!appleId.trim() || !password) { animateState(() => setError("请输入账号和密码")); return }
    submitting.current = true
    const credentials = { appleId: appleId.trim(), password, ...(continueVerification ? { continueVerification: true } : {}) }
    animateState(() => setError(""))
    let success = false
    try { success = await model.add(credentials, authenticated ? accept : undefined) }
    finally {
      credentials.password = ""
      submitting.current = false
      // 由本次操作结束来清理验证，不依赖 adding 状态先后触发页面 effect。
      verification.cancel()
    }
    Thread.runInMain(() => { if (alive.current && success) { setPassword(""); if (!authenticated) close() } })
  }
  const submitAction = useStableAction((): void => { void submit() })
  const continueAction = useStableAction((): void => { void submit(true) })
  const changeCredentials = (): void => {
    if (model.form.read().canContinueVerification) model.dismissFormError()
  }
  const actions = useMemo(() => <HStack key="login-actions" transition={Transition.identity()} spacing={10} padding={{ top: 20 }}>
    <AccountButton key="cancel" title="取消" variant="neutral" action={close} />
    <AddAccountSubmit key="submit" source={buttonSource} action={submitAction} />
  </HStack>, [buttonSource, close, submitAction])
  const verificationView = useMemo(() => <AccountVerification verification={displayedVerification} close={close} focus={focus} />, [displayedVerification, close, focus])
  // 内容测量只调整外侧视口；不让高度反馈再次提交所有输入框和验证控件。
  const content = useMemo(() => retiring.current && lastContent.current ? lastContent.current : <VStack alignment="leading" spacing={0} padding={wide ? 30 : 25} frame={{ maxWidth: Infinity }} fixedSize={{ horizontal: false, vertical: true }}
      background={<GeometryReader>{g => <ReportHeight height={g.size.height} onHeight={next => onHeight?.(next)} />}</GeometryReader>}>
      <Text font={{ name: "Menlo-Regular", size: 9 }} kerning={1.7} foregroundStyle={theme.accent} padding={{ bottom: 17 }}>ONE MORE POSSIBILITY</Text>
      <HStack spacing={0} padding={{ bottom: 12 }}><Text font={{ name: "PingFangSC-Regular", size: 22 }} contentTransition="opacity">{waiting ? "验证 Apple ID" : "添加商店账号"}</Text><Spacer minLength={0} /><CloseAccountButton action={close} /></HStack>
      <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary} padding={{ bottom: 12 }} contentTransition="opacity">{waiting ? appleId : "使用你的 App Store 账号。"}</Text>
      {waiting ? verificationView : <VStack key="credentials" transition={Transition.opacity()} alignment="leading" spacing={0} disabled={form.adding}>
      <VStack alignment="leading" spacing={8} padding={{ top: 19 }}>
        <Text font={{ name: "PingFangSC-Regular", size: 12 }}>账号</Text>
      <LoginField title="Apple ID 邮箱或手机号" label="账号" value={appleId} onChanged={value => { changeCredentials(); setAppleId(value) }} disabled={form.adding} focus={focus} />
      </VStack>
      <VStack alignment="leading" spacing={8} padding={{ top: 19 }}>
        <Text font={{ name: "PingFangSC-Regular", size: 12 }}>密码</Text>
      <LoginField title="输入密码" label="密码" value={password} onChanged={value => { changeCredentials(); setPassword(value) }} secret disabled={form.adding} focus={focus} />
      </VStack>
      </VStack>}
      <VStack spacing={0} frame={{ height: form.adding && !waiting ? 34 : 0, alignment: "topLeading" }} clipped
        allowsHitTesting={false} accessibilityHidden={!form.adding || waiting}>
      <HStack spacing={9} frame={{ height: 16 }} padding={{ top: 18 }} fixedSize={{ horizontal: false, vertical: true }}>
        <ProgressView progressViewStyle="circular" controlSize="small" tint={theme.accent} />
        <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary}>正在登录商店，请稍候…</Text>
      </HStack>
      </VStack>
      {!waiting ? <LoginFeedback message={error || form.error} retryAt={error ? undefined : form.retryAt} /> : null}
      {!waiting ? <ContinueVerification source={buttonSource} action={continueAction} /> : null}
      {!waiting ? actions : null}
    </VStack>, [theme, wide, appleId, password, error, form, waiting, model, verification, close, onHeight, authenticated, focus, actions, verificationView, continueAction])
  // 成功后的清理照常执行，旧表单只保留退场画面，避免验证页/进度行在形变中二次布局。
  lastContent.current = content
  return <ScrollView clipped frame={{ height: maxHeight }}>{content}</ScrollView>
}
