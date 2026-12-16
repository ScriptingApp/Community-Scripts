import type { VirtualNode } from "scripting"
import { InputField } from "../../../components/InputField"
import { useTheme } from "../../../theme"
import type { LoginFocus } from "./loginFocus"
export const LoginField = ({ title, label, value, onChanged, secret = false, code = false, disabled = false, focus }: {
 title: string; label: string; value: string; onChanged: (value: string) => void; secret?: boolean; code?: boolean; disabled?: boolean; focus?: LoginFocus
}): VirtualNode => {
 const theme = useTheme()
 return <InputField title={title} value={value} onChanged={onChanged} secure={secret} disabled={disabled} focus={focus}
   appearance={{ fill: theme.background, border: theme.border, accent: theme.accent, secondary: theme.textSecondary }}
   minimumHeight={code ? 64 : 46} labels={{ clear: `清空${label}`, reveal: "显示密码", conceal: "隐藏密码" }}
   inputOptions={{ keyboardType: code ? "numberPad" : secret ? "default" : "emailAddress", kerning: code && value ? 6 : 0,
     font: { name: code && value ? "Menlo-Regular" : "PingFangSC-Regular", size: code && value ? 26 : 13 } }}/>
}
