import { Text } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../../theme"
import { useLoginCountdown } from "./useLoginCountdown"

// 等待提示放在错误区域，按钮文案保持稳定；数字使用原生数字过渡。
export const LoginFeedback = ({ message, retryAt = 0, compact = false }: { message: string; retryAt?: number; compact?: boolean }): VirtualNode | null => {
  const theme = useTheme(), seconds = useLoginCountdown(message ? retryAt : 0)
  const suffix = retryAt ? seconds > 0 ? `（${seconds} 秒后可重试）` : "（可以重试了）" : ""
  if (!message) return null
  return <Text transition={Transition.identity()} font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.statusDanger} lineSpacing={3}
    contentTransition={retryAt ? "numericText" : "identity"} frame={{ minHeight: 18 }} padding={{ top: compact ? 0 : 12 }}>{message + suffix}</Text>
}
