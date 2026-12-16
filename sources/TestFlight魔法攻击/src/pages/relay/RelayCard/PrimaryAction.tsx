import { Button, HStack, Text, Spacer } from "scripting"
import type { VirtualNode } from "scripting"
import { useStableAction } from "../../../hooks/useStableAction"
import { useTheme } from "../../../theme"
import { typography } from "../../../typography"
import { ActionSymbol } from "./ActionSymbol"
export const actionMetrics = { cornerRadius: 13, height: 50 } as const
export const PrimaryAction = ({ title, action, disabled = false, symbol = "arrow.up.right", width }: { width: number; title: string; action: () => Promise<void>; disabled?: boolean; symbol?: string }): VirtualNode => {
 const theme = useTheme()
 const invoke = useStableAction(action)
 return <Button action={invoke} disabled={disabled} buttonStyle="plain" accessibilityLabel={title} frame={{ width, height: actionMetrics.height }}>
   <HStack spacing={10} frame={{ width, height: actionMetrics.height }} foregroundStyle={disabled ? theme.actionDisabledForeground : theme.actionPrimaryForeground}
     background={{ style: disabled ? theme.actionDisabledBackground : theme.actionPrimaryBackground, shape: { type: "rect", cornerRadius: actionMetrics.cornerRadius } }} contentShape={{ type: "rect", cornerRadius: actionMetrics.cornerRadius }}>
     <Spacer minLength={0} /><Text contentTransition="identity" font={typography.label} kerning={0.5}>{title}</Text><ActionSymbol symbol={symbol} color={disabled ? theme.actionDisabledForeground : theme.actionPrimaryForeground} /><Spacer minLength={0} />
   </HStack>
 </Button>
}
