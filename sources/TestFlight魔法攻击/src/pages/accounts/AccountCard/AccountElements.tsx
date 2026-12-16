import { HStack, Text, Circle, RoundedRectangle, ZStack, VStack } from "scripting"
import type { VirtualNode } from "scripting"
import type { StoreAccount, AccountOperation } from "../../../accounts/types"
import type { AccountProgressSource } from "../../../accounts/progress"
import { useAccountSync } from "../AccountDetails/useAccountSync"
import { AccountSync } from "../AccountDetails/AccountSync"
import { accountStatus, accountColor } from "../presentation/presentation"
import { useTheme } from "../../../theme"

export const Monogram = ({ account, large = false }: { account: StoreAccount; large?: boolean }): VirtualNode => {
  const theme = useTheme()
  return <Text font={{ name: "Baskerville-Italic", size: large ? 30 : 28 }} foregroundStyle={theme.accent}
    frame={{ width: large ? 44 : 38, height: large ? 44 : 38 }}
    background={{ style: theme.background, shape: { type: "rect", cornerRadius: 11 } }} overlay={<RoundedRectangle cornerRadius={11} stroke={theme.border} allowsHitTesting={false} />} accessibilityHidden>{account.monogram}</Text>
}
export const AccountStatus = ({ account, operation, progress, detailed = false, fontSize = 11 }: { account: StoreAccount; operation?: AccountOperation; progress?: AccountProgressSource; detailed?: boolean; fontSize?: number }): VirtualNode => {
  const color = accountColor(account, useTheme(), operation)
  const snapshot = useAccountSync(account.id, progress)
  const syncing = snapshot && snapshot.state !== "complete"
  return <ZStack alignment="leading">
    {syncing ? <VStack key="sync" transition={Transition.opacity()}><AccountSync snapshot={snapshot} detailed={detailed} fontSize={fontSize} /></VStack> : <HStack key="status" transition={Transition.opacity()} spacing={5} foregroundStyle={color}>
    <Circle fill={color} frame={{ width: 4, height: 4 }} accessibilityHidden />
    <Text font={{ name: "PingFangSC-Regular", size: fontSize }} contentTransition="opacity" lineLimit={1}>{accountStatus(account, operation)}</Text>
    </HStack>}
  </ZStack>
}
