import { HStack, Spacer, VStack } from "scripting"
import type { MergedItem } from "../hooks/useDownloadItems"
import DownloadProgress from "./DownloadProgressBar"
import { AnimText } from "../../../components/AnimText"
import { tr } from "../../../localization"

export default function DownloadingInfo({ item, dominantColors }: { item: MergedItem, dominantColors?: RGBAColor[] }) {
  const status = item.status
  const versionText = `v${item.displayVersion}${item.buildNumber ? ` (${item.buildNumber})` : ""}`

  return (
    <VStack spacing={4} padding={{ horizontal: -25 }} alignment="leading">
      <HStack spacing={4}>
        <AnimText font="body" truncationMode="tail"
        lineLimit={1} fontWeight="regular">{item.name}</AnimText>
        <AnimText font="footnote" fontWeight="regular" foregroundStyle="tertiaryLabel"
          lineLimit={1} truncationMode="tail">{versionText}</AnimText>
        <Spacer />
      </HStack>
      {status !== "queued" && (
        <DownloadProgress
          id={item.taskKey}
          status={status}
          installMode={item.installMode}
          errorMessage={item.errorMessage}
          dominantColors={dominantColors}
        />
      )}
      {item.accountEmail ? (
        <AnimText font="footnote" foregroundStyle="tertiaryLabel" truncationMode="tail" lineLimit={1}>
          {tr("账号")}{item.accountEmail}
        </AnimText>
      ) : undefined}
   </VStack>
  )
}
