import { HStack, Spacer, VStack } from "scripting"
import type { MergedItem } from "../hooks/useDownloadItems"
import { getProgress } from "../../../hooks/useAppsState"
import { formatSize } from "../../../utils/formatSize"
import { AnimText } from "../../../components/AnimText"
import TestFlightDeviceIcons from "./TestFlightDeviceIcons"
import { tr } from "../../../localization"

const detailTextProps = {
  font: "footnote" as const,
  foregroundStyle: "secondaryLabel" as const,
}

export default function CompletedInfo({ item }: { item: MergedItem }) {
  const size = item.size || (item.taskKey ? getProgress(item.taskKey)?.total : 0) || 0
  const versionText = `v${item.displayVersion}${item.buildNumber ? ` (${item.buildNumber})` : ""}`

  return (
    <VStack spacing={2} padding={{ leading: -25, trailing: -35 }} alignment="leading">
      <HStack spacing={4}>
        <AnimText font="body" fontWeight="regular" truncationMode="tail" lineLimit={1}>{item.name}</AnimText>
        <AnimText font="footnote" fontWeight="regular" foregroundStyle="tertiaryLabel"
          lineLimit={1} truncationMode="tail">{versionText}</AnimText>
        <Spacer />
      </HStack>
      {item.tf && !item.tfEnvironment?.includes("default") ? (
        <HStack spacing={6}>
          {item.tfEnvironment?.length ? <TestFlightDeviceIcons devices={item.tfEnvironment} /> : null}
          <AnimText {...detailTextProps} lineLimit={1}>{formatSize(size)}</AnimText>
        </HStack>
      ) : <AnimText {...detailTextProps}>{tr("安装包")}{formatSize(size)}</AnimText>}
      {item.accountEmail ? (
        <AnimText {...detailTextProps} truncationMode="tail" lineLimit={1}>
          {tr("账号")}{item.accountEmail}
        </AnimText>
      ) : undefined}
    </VStack>
  )
}
