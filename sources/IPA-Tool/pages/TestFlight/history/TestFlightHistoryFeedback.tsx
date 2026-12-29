import { Button, Text, VStack } from "scripting"
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"

export function TestFlightHistoryRetry({ action }: { action: () => void }) {
  return (
    <Button buttonStyle="borderless" action={action}>
      <Text frame={{ minWidth: 44, minHeight: 44 }} contentShape="rect">{tr("重试")}</Text>
    </Button>
  )
}

export function TestFlightHistoryRequestFeedback({ message, retry }: { message: string; retry: () => void }) {
  return (
    <VStack spacing={8} alignment="leading">
      <Text foregroundStyle="secondaryLabel">{tr("加载失败：{0}", displayError(message, "无法加载 TestFlight，请重试"))}</Text>
      <TestFlightHistoryRetry action={retry} />
    </VStack>
  )
}
