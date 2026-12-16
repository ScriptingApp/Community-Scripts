import { Button, HStack, Text, Image, Circle, ZStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../../theme"

export const AccountButton = ({ title, symbol, action, disabled = false, variant = "secondary", animatedTitle = true }: { title: string; symbol?: string; action: () => void; disabled?: boolean; variant?: "secondary" | "primary" | "danger" | "neutral"; animatedTitle?: boolean }): VirtualNode => {
  const theme = useTheme()
  const danger = variant === "danger", primary = variant === "primary"
  return <Button action={action} buttonStyle="plain" disabled={disabled} accessibilityLabel={title}>
    <HStack spacing={7} frame={{ maxWidth: Infinity, minHeight: 46 }}
      foregroundStyle={danger ? theme.statusDanger : primary ? theme.actionPrimaryForeground : variant === "neutral" ? theme.textPrimary : theme.textAccent}
      background={{ style: danger ? theme.dangerWash : primary ? theme.actionPrimaryBackground : theme.surfaceRecessed, shape: { type: "rect", cornerRadius: 12 } }} contentShape={{ type: "rect", cornerRadius: 12 }}>
      {symbol ? <Image systemName={symbol} font={14} /> : null}<Text font={{ name: "PingFangSC-Regular", size: 12 }} contentTransition={animatedTitle ? "opacity" : "identity"}>{title}</Text>
    </HStack>
  </Button>
}
export const CloseAccountButton = ({ action }: { action: () => void }): VirtualNode => {
  const theme = useTheme()
  return <Button action={action} buttonStyle="plain" accessibilityLabel="关闭" keyboardShortcut="cancelAction">
    <ZStack alignment="center" frame={{ width: 44, height: 44 }} contentShape="circle">
      <Circle fill={theme.surfaceRecessed} stroke={theme.border} frame={{ width: 36, height: 36 }} accessibilityHidden />
      <Image systemName="xmark" font={14} foregroundStyle={theme.textSecondary} accessibilityHidden />
    </ZStack>
  </Button>
}
