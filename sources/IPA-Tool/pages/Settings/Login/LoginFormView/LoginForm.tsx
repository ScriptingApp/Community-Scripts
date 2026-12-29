import { Divider, Text, VStack, useState } from "scripting"
import { useLoginHandler, type LoginRequest } from "../../../../hooks/useLoginHandler"
import { GlassInput } from "./GlassInput"
import { LoginButton } from "./LoginButton"
import { loginPanelGlassProps } from "./styles"
import { tr } from "../../../../localization"
import { displayError } from "../../../../localization/feedback"

export type LoginFormProps = {
  account?: { account: string; password: string }
  login: LoginRequest
  onSubmittingChange?: (submitting: boolean) => void
  onSuccess?: () => void
}

const emptyCredentials = { username: "", password: "" }

export function LoginForm({ account, login, onSubmittingChange, onSuccess }: LoginFormProps) {
  const [credentials, setCredentials] = useState(() => account
    ? { username: account.account, password: account.password }
    : emptyCredentials)
  const [code, setCode] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showsCode, setShowsCode] = useState(false)
  const { busy, error, handleLogin } = useLoginHandler(login, onSubmittingChange)
  const cannotSubmit = busy || (code.length > 0 && code.length !== 6)

  const showCode = (visible: boolean) =>
    void withAnimation(Animation.easeOut(0.2), () => setShowsCode(visible))

  const submit = async () => {
    if (cannotSubmit) return
    const accepted = await handleLogin(credentials.username, credentials.password, code, () => showCode(true))
    if (accepted === undefined) return
    if (code) setCode("")
    if (!accepted) return
    setCredentials(emptyCredentials)
    setShowPassword(false)
    setShowsCode(false)
    onSuccess?.()
  }

  const editCredentials = (patch: Partial<typeof emptyCredentials>) => {
    setCredentials(previous => ({ ...previous, ...patch }))
    setCode("")
    if (showsCode) showCode(false)
  }

  return (
    <VStack spacing={16}>
      <VStack spacing={0} padding={{ horizontal: 16 }} {...loginPanelGlassProps}>
        <GlassInput label="Apple ID" prompt="example@icloud.com"
          value={credentials.username} onChanged={username => editCredentials({ username })} disabled={busy} grouped />
        <Divider />
        <GlassInput label={tr("密码")} prompt="••••••••••"
          value={credentials.password} onChanged={password => editCredentials({ password })} disabled={busy} grouped
          secure showPassword={showPassword} onTogglePassword={() => setShowPassword(!showPassword)} />
      </VStack>
      <LoginButton
        title={code ? tr("验证并登录") : tr("登录")}
        loading={busy}
        disabled={cannotSubmit}
        action={submit}
      />
      {showsCode ? (
        <GlassInput label={tr("验证码")} prompt={tr("输入 6 位验证码")} value={code}
          onChanged={value => setCode(value.replace(/\D/g, "").slice(0, 6))}
          keyboardType="numberPad" textContentType="oneTimeCode"
          disabled={busy} autofocus revealTransition={Transition.opacity()} />
      ) : null}
      {error ? <Text font="footnote" foregroundStyle="systemRed"
        frame={{ maxWidth: "infinity", alignment: "leading" }}>{displayError(error, "登录失败，请检查账号信息后重试")}</Text> : null}
    </VStack>
  )
}
