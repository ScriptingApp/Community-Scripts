import { GeometryReader, HStack, Text, VStack } from "scripting"
import type { VirtualNode } from "scripting"
import { ReportHeight } from "../../../layouts/ReportHeight"
import { useTheme } from "../../../theme"
import { AccountButton } from "../AccountActions/AccountActions"

type Action = { title: string; action: () => void; disabled?: boolean; symbol?: string }
type Props = {
  title: string; message: string; identity?: string; note?: string; error?: string
  cancel: Action; confirm: Action
  onHeight?: (height: number) => void
  width?: number; inset?: number; gap?: number; animateError?: boolean
}

// 只负责账号确认内容和被动测量；操作、滚动视口及形变交接由调用方拥有。
export const AccountConfirmation = ({ title, message, identity, note, error, cancel, confirm,
  onHeight, width, inset = 24, gap = 18, animateError = false }: Props): VirtualNode => {
  const theme = useTheme()
  return <VStack alignment="leading" spacing={gap} padding={inset} frame={{ width, maxWidth: width === undefined ? Infinity : undefined }}
    background={onHeight ? <GeometryReader>{g => <ReportHeight height={g.size.height} onHeight={onHeight} />}</GeometryReader> : undefined}>
    <Text font={{ name: "PingFangSC-Regular", size: 23 }} accessibilityAddTraits="isHeader">{title}</Text>
    {identity ? <Text font={{ name: "Menlo-Regular", size: 12 }}>{identity}</Text> : null}
    <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary} lineSpacing={6}>{message}</Text>
    {note ? <Text font={{ name: "PingFangSC-Regular", size: 11 }} foregroundStyle={theme.textSecondary}>{note}</Text> : null}
    {error ? <Text contentTransition={animateError ? "opacity" : undefined} font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.statusDanger}>{error}</Text> : null}
    <HStack spacing={10}>
      <AccountButton {...cancel} />
      <AccountButton {...confirm} variant="danger" />
    </HStack>
  </VStack>
}
