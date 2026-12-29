import { ProgressView, Text, VStack } from "scripting"
import { resolveTestFlightDownloadBuild, type TestFlightBuild } from "../../../services/api/testFlight"
import { formatSize } from "../../../utils/formatSize"
import type { useTestFlightNotes } from "./TestFlightBuildNotes"
import { testFlightCardSecondaryText } from "../shared/cardStyles"
import { TestFlightHistoryRetry } from "./TestFlightHistoryFeedback"
import type { useTestFlightBuildRequest } from "./useTestFlightRequest"
import { getAppLanguage, tr } from "../../../localization"

export const testFlightBuildNeedsDetails = (build: TestFlightBuild) =>
  !build.notes || !build.version || !build.number || !build.size || !build.expiration

export const readTestFlightBuildInfo = (build: TestFlightBuild, request: ReturnType<typeof useTestFlightBuildRequest>) => {
  const result = request.state.status === "ready" && request.state.result?.id === build.id
    ? request.state.result : undefined
  const needsDetails = testFlightBuildNeedsDetails(build)
  const version = build.version || result?.version
  const number = build.number || result?.number
  const downloadBuild = resolveTestFlightDownloadBuild(build, result)

  return {
    label: version && number ? `${version} (${number})` : version || number || build.id,
    notes: build.notes || result?.notes,
    size: build.size || result?.size,
    expiration: downloadBuild.expiration ?? result?.expiration,
    downloadBuild,
    loading: needsDetails && request.state.status === "loading",
    failed: request.state.status === "failed",
    start: () => {
      if (needsDetails) request.start()
    },
    retry: request.reload,
  }
}

export function TestFlightFadingText({ text }: { text: string }) {
  return (
    <VStack alignment="leading" spacing={0} animation={{ animation: Animation.smooth({ duration: 0.3 }), value: text }}>
      <Text key={text} font="body" lineSpacing={4} textSelection transition={Transition.opacity()}>{text}</Text>
    </VStack>
  )
}

export default function TestFlightBuildInfo({ details, notes, showHeading = true }: {
  details: ReturnType<typeof readTestFlightBuildInfo>
  notes: ReturnType<typeof useTestFlightNotes>
  showHeading?: boolean
}) {
  const expires = Date.parse(details.expiration ?? "")
  const checkingAvailability = details.loading && details.downloadBuild.availabilityPending
  const metadata = [
    details.size ? formatSize(details.size) : undefined,
    Number.isFinite(expires) ? tr("{0} 到期", new Date(expires).toLocaleDateString(getAppLanguage())) : undefined,
    !details.downloadBuild.available && !details.downloadBuild.deviceIncompatible && !checkingAvailability ? tr("不可下载") : undefined,
  ].filter(Boolean).join(" · ")

  return (
    <VStack alignment="leading" spacing={8} frame={{ maxWidth: "infinity", alignment: "leading" }}>
      {metadata ? <Text font="subheadline" foregroundStyle={testFlightCardSecondaryText} monospacedDigit>{metadata}</Text> : null}
      {showHeading ? <Text font="headline" accessibilityAddTraits="isHeader">{tr("测试内容")}</Text> : null}
      {notes.text ? <TestFlightFadingText text={notes.text} /> : null}
      {notes.failed ? <Text font="footnote" foregroundStyle="secondaryLabel">{tr("无法翻译，已保留原文。")}</Text> : null}
      {!details.notes && !details.loading && !details.failed ? (
        <Text foregroundStyle="secondaryLabel">{tr("开发者未提供测试内容")}</Text>
      ) : null}
      {details.loading ? (
        <ProgressView
          progressViewStyle="circular"
          accessibilityLabel={details.notes ? tr("正在读取构建信息") : tr("正在读取测试内容")}
          frame={{ maxWidth: "infinity", alignment: "center" }}
        />
      ) : null}
      {details.failed ? (
        <VStack spacing={4} alignment="leading">
          <Text foregroundStyle="secondaryLabel">{details.notes ? tr("部分构建信息无法读取") : tr("无法读取测试内容")}</Text>
          <TestFlightHistoryRetry action={details.retry} />
        </VStack>
      ) : null}
    </VStack>
  )
}
