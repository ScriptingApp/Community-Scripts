import { Button, HStack, Image, RoundedRectangle, SecureField, TextField, useState, useEffect } from "scripting"
import type { VirtualNode, Color, CommonViewProps } from "scripting"
import { animateState } from "../../hooks/animateState"
import { useStableAction } from "../../hooks/useStableAction"

// 焦点与密码显隐只由当前输入组件消费，不向表单和业务页面传播。
export type FieldFocus = { activate: (blur: () => void) => void; release: (blur: () => void) => void }
export type InputAppearance = { fill: Color; border: Color; accent: Color; secondary: Color }
export type InputFieldProps = {
 title: string; value: string; onChanged: (value: string) => void; appearance?: Partial<InputAppearance>
 secure?: boolean; disabled?: boolean; focus?: FieldFocus; minimumHeight?: number
 labels?: Partial<{ clear: string; reveal: string; conceal: string }>
 inputOptions?: Pick<CommonViewProps, "keyboardType" | "font" | "kerning" | "textInputAutocapitalization" | "autocorrectionDisabled">
}
const defaultAppearance: InputAppearance = { fill: "secondarySystemBackground", border: "separator", accent: "systemBlue", secondary: "secondaryLabel" }
const defaultLabels = { clear: "Clear", reveal: "Show", conceal: "Hide" }

export const InputField = ({ title, value, onChanged, appearance, secure = false, disabled = false, focus,
 minimumHeight = 46, labels, inputOptions = {} }: InputFieldProps): VirtualNode => {
  const colors = { ...defaultAppearance, ...appearance }, text = { ...defaultLabels, ...labels }
  const [focused, setFocused] = useState(false), [revealed, setRevealed] = useState(false)
  const blur = useStableAction(() => setFocused(false))
  useEffect(() => () => focus?.release(blur), [focus, blur])
  const input = { title, value, onChanged, onFocus: () => { focus?.activate(blur); animateState(() => setFocused(true)) },
    onBlur: () => { focus?.release(blur); animateState(blur) },
    textFieldStyle: "plain" as const, font: 13,
    frame: { minWidth: 0, maxWidth: Infinity }, textInputAutocapitalization: "never" as const, autocorrectionDisabled: true, ...inputOptions }
  return <HStack spacing={0} padding={{ leading: 13, trailing: 2 }} frame={{ minHeight: minimumHeight }} disabled={disabled}
    background={{ style: colors.fill, shape: { type: "rect", cornerRadius: 10 } }}
    overlay={<RoundedRectangle cornerRadius={10} stroke={focused ? colors.accent : colors.border} allowsHitTesting={false} />}>
    {secure && !revealed ? <SecureField {...input} autofocus={focused} /> : <TextField {...input} autofocus={focused}
      keyboardType={inputOptions.keyboardType ?? "default"} />}
    <Button action={() => { if (!disabled) onChanged("") }} buttonStyle="plain" accessibilityLabel={text.clear}
      disabled={disabled || !value} opacity={value ? 1 : 0} accessibilityHidden={!value}>
      <Image systemName="xmark.circle.fill" font={14} foregroundStyle={colors.secondary} frame={{ width: 44, height: 44 }} contentShape="rect" accessibilityHidden />
    </Button>
    {secure ? <Button action={() => { if (!disabled) animateState(() => setRevealed(previous => !previous)) }} buttonStyle="plain"
      accessibilityLabel={revealed ? text.conceal : text.reveal}>
      <Image systemName={revealed ? "eye.slash" : "eye"} font={16} foregroundStyle={colors.secondary} frame={{ width: 44, height: 44 }} contentShape="rect" accessibilityHidden />
    </Button> : null}
  </HStack>
}
