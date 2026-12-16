import { Button, Divider, HStack, Image, Text, VStack, useEffect, useMemo, useState, type CommonViewProps } from "scripting"
import { canDirectlyInstallTestFlightBuild, type TestFlightApp, type TestFlightBuild } from "../../../services/api/testFlight"
import { downloadPackageSwipeButton } from "../../../components/DownloadPackageSwipe"
import { useLoopbackReady } from "../../../hooks/useLoopbackReady"
import { useStreamInstallEnabled } from "../../../hooks/useStreamInstallEnabled"
import { downloadTestFlightPackageFromSwipe, testFlightDownloadRemoval, testFlightDownloadSwipeModifiers } from "../shared/TestFlightDownloadSwipe"
import TestFlightBuildInfo, { readTestFlightBuildInfo } from "./TestFlightBuildInfo"
import { useTestFlightBuildRequest } from "./useTestFlightRequest"
import { readCachedTestFlightNotesText, useTestFlightNotes } from "./TestFlightBuildNotes"
import TestFlightBuildScroll from "./TestFlightBuildScroll"
import { historyCardInset, TestFlightHistoryCard, type HistoryCardMeasurement } from "./TestFlightHistoryCard"
import type { HistoryRowLayout } from "./TestFlightHistoryPage"
import { testFlightCardSecondaryText } from "../shared/cardStyles"
import TestFlightInstallButton, { testFlightInstallLabels } from "../shared/TestFlightInstallButton"
import { TestFlightBuildSizeReader, useTestFlightBuildCardHeight } from "./TestFlightBuildCardHeight"
import type { TestFlightBuildCardMotion } from "./motion/TestFlightBuildCardMotion"
import { tr } from "../../../localization"

const readTitleSummary = (original?: string) => readCachedTestFlightNotesText(original)
  ?.split(/\r\n|[\n\r\u2028\u2029]/)
  .filter(line => line.trim().length > 0)
  .join("\n")

function TestFlightBuildTitle({ label, original, expanded, height, onMeasure, onToggle }: {
  label: string
  original?: string
  expanded: boolean
  height?: number
  onMeasure: (height: number) => void
  onToggle: () => void
}) {
  const [summary, setSummary] = useState<string | undefined>(() => readTitleSummary(original))
  useEffect(() => {
    if (expanded) return
    const next = readTitleSummary(original)
    setSummary(previous => previous === next ? previous : next)
  }, [expanded, original])

  return (
    <Button action={onToggle} buttonStyle="plain"
      accessibilityLabel={expanded ? tr("收起 {0} 的详情", label) : tr("展开 {0} 的详情", label)}
      accessibilityValue={expanded ? undefined : summary}>
      <VStack alignment="leading" spacing={0}
        frame={{ maxWidth: "infinity", minHeight: 44, alignment: "leading" }} contentShape="rect">
        <HStack spacing={6}>
          <Text font="body" fontWeight="semibold" monospacedDigit>{label}</Text>
          <Image systemName="chevron.down" font="caption2" fontWeight="semibold"
            foregroundStyle={testFlightCardSecondaryText} rotationEffect={expanded ? 180 : 0} accessibilityHidden />
        </HStack>
        {summary ? (
          <VStack spacing={0} alignment="leading" frame={{ height, alignment: "topLeading" }}
            clipped accessibilityHidden={expanded}>
            <VStack spacing={0} alignment="leading" padding={{ top: 4 }}
              fixedSize={{ horizontal: false, vertical: true }}
              background={<TestFlightBuildSizeReader report={onMeasure} />}>
              <Text font={13} foregroundStyle={testFlightCardSecondaryText} lineLimit={2}>{summary}</Text>
            </VStack>
          </VStack>
        ) : null}
      </VStack>
    </Button>
  )
}

export default function TestFlightBuildCard({ account, app, build, translation, accentBackground, measurement, motion, layout }: {
  account: string
  app: TestFlightApp
  build: TestFlightBuild
  translation?: Translation
  accentBackground?: CommonViewProps["background"]
  measurement?: HistoryCardMeasurement
  motion: TestFlightBuildCardMotion
  layout: HistoryRowLayout
}) {
  const details = readTestFlightBuildInfo(build, useTestFlightBuildRequest(account, app, build))
  const { downloadBuild } = details
  const streamInstallEnabled = useStreamInstallEnabled()
  const preferStream = useLoopbackReady(streamInstallEnabled && canDirectlyInstallTestFlightBuild(app, downloadBuild))
  const { heights, showDetail, expanded, setSummary, setDetail } = useTestFlightBuildCardHeight(motion, build.id, !!details.notes)
  const translationGate = useMemo(() => ({
    isReady: () => motion.isReady(build.id),
    onReady: (resume: () => void) => motion.onExpanded(build.id, resume),
  }), [motion, build.id])
  const notes = useTestFlightNotes(details.notes, translation, expanded, translationGate)
  const { label } = details
  const toggle = () => {
    motion.toggle(build.id)
    if (!expanded) details.start()
  }

  const swipe = preferStream
    ? downloadPackageSwipeButton(() => downloadTestFlightPackageFromSwipe(account, app, downloadBuild)) : undefined
  return (
    <VStack {...layout} modifiers={testFlightDownloadSwipeModifiers(account, app.id, downloadBuild, false, swipe)}
      contextMenu={{
        menuItems: <Button title={tr("删除下载任务")} systemImage="trash" role="destructive"
          action={testFlightDownloadRemoval(account, app.id, downloadBuild)} />,
      }}>
      <TestFlightHistoryCard accentBackground={accentBackground} measurement={measurement} fullWidth>
        <VStack spacing={0} alignment="leading">
          <HStack spacing={8} padding={{ horizontal: historyCardInset }}>
            <TestFlightBuildTitle label={label} original={details.notes} expanded={expanded}
              height={heights.summary} onMeasure={setSummary} onToggle={toggle} />
            <TestFlightInstallButton account={account} app={app} build={downloadBuild} preferStream={preferStream}
              labels={testFlightInstallLabels(`${app.name} ${label}`, downloadBuild)} />
          </HStack>
          {showDetail ? (
            <VStack alignment="leading" spacing={0} frame={{ height: heights.detail, alignment: "topLeading" }}
              clipped allowsHitTesting={expanded && heights.detail > 0} accessibilityHidden={!expanded || heights.detail === 0}>
              <VStack alignment="leading" spacing={8} padding={{ top: 8 }}
                fixedSize={{ horizontal: false, vertical: true }}
                background={<TestFlightBuildSizeReader report={setDetail} />}>
                <Divider padding={{ horizontal: historyCardInset }} />
                <TestFlightBuildScroll translationAction={notes.action}
                  header={<Text font="headline" accessibilityAddTraits="isHeader">{tr("测试内容")}</Text>}>
                  <TestFlightBuildInfo details={details} notes={notes} showHeading={false} />
                </TestFlightBuildScroll>
              </VStack>
            </VStack>
          ) : null}
        </VStack>
      </TestFlightHistoryCard>
    </VStack>
  )
}
