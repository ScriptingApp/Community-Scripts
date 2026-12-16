import { Button, HStack, Image, SecureField, Text, TextField, VStack, ZStack, type CommonViewProps, type TextContentType } from "scripting";
import { AnimText } from "../../../../components/AnimText";
import { pillGlassProps } from "./styles";
import { tr } from "../../../../localization"

type GlassInputProps = {
  label: string;
  prompt: string;
  value: string;
  onChanged: (value: string) => void;
  keyboardType?: "numberPad";
  textContentType?: TextContentType;
  autofocus?: boolean;
  disabled?: boolean;
  revealTransition?: CommonViewProps["transition"];
  secure?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  grouped?: boolean;
};

const groupedFieldProps = {
  frame: { maxWidth: "infinity", minHeight: 44, alignment: "leading" },
} as const;

export function GlassInput({
  label,
  prompt,
  value,
  onChanged,
  keyboardType,
  textContentType,
  autofocus,
  disabled,
  revealTransition,
  secure = false,
  showPassword = false,
  onTogglePassword,
  grouped = false,
}: GlassInputProps) {
  const showsClear = value.length > 0;
  const showsPasswordToggle = secure && !!onTogglePassword;
  const trailingSpace = (showsClear ? 44 : 0) + (showsPasswordToggle ? 44 : 0);

  return (
    <VStack alignment="leading" spacing={grouped ? 0 : 7}
      padding={grouped ? { top: 9, bottom: 4 } : undefined}
      allowsHitTesting={!disabled} transition={revealTransition}>
      {grouped ? <Text font="footnote" foregroundStyle="secondaryLabel">{label}</Text> :
        <AnimText font="callout" foregroundStyle="secondaryLabel">{label}</AnimText>}
      <ZStack alignment="trailing">
        <HStack {...(grouped ? groupedFieldProps : pillGlassProps)}>
          {secure && !showPassword ? (
            <SecureField
              title=""
              accessibilityLabel={label}
              prompt={prompt}
              value={value}
              onChanged={value => { if (!disabled) onChanged(value); }}
              textContentType="password"
              textFieldStyle="plain"
              padding={{ trailing: trailingSpace }}
            />
          ) : (
            <TextField
              title=""
              accessibilityLabel={label}
              prompt={prompt}
              value={value}
              onChanged={value => { if (!disabled) onChanged(value); }}
              keyboardType={keyboardType}
              textContentType={textContentType ?? (secure ? "password" : "username")}
              autofocus={autofocus}
              textFieldStyle="plain"
              textInputAutocapitalization="never"
              padding={{ trailing: trailingSpace }}
            />
          )}
        </HStack>
        <HStack spacing={0} padding={grouped ? undefined : { trailing: 8 }}>
          {showsClear && (
            <Button action={() => { if (!disabled) onChanged(""); }} buttonStyle="plain"
              disabled={!!disabled} accessibilityLabel={tr("清空{0}", label)}>
              <Image systemName="xmark.circle.fill" font={17}
                foregroundStyle="secondaryLabel"
                frame={{ width: 44, height: 44 }} contentShape="rect" />
            </Button>
          )}
          {showsPasswordToggle && (
            <Button action={() => { if (!disabled) onTogglePassword?.(); }} buttonStyle="plain"
              disabled={!!disabled} accessibilityLabel={showPassword ? tr("隐藏密码") : tr("显示密码")}>
              <Image
                systemName={showPassword ? "eye.slash" : "eye"}
                font={17}
                foregroundStyle="secondaryLabel"
                frame={{ width: 44, height: 44 }}
                contentShape="rect"
              />
            </Button>
          )}
        </HStack>
      </ZStack>
    </VStack>
  );
}
