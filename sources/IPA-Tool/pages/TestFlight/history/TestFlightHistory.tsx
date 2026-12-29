import { HStack, NavigationLink, Spacer, Text, VStack, useEffect, useMemo, type CommonViewProps, type VirtualNode } from "scripting"
import { AppCardHistoryLabel } from "../../../components/AppCardLayout"
import EmptyState from "../../../components/EmptyState"
import type { TestFlightApp, TestFlightBuild } from "../../../services/api/testFlight"
import TestFlightBuildInfo, { readTestFlightBuildInfo, testFlightBuildNeedsDetails, TestFlightFadingText } from "./TestFlightBuildInfo"
import { useTestFlightNotes, useTestFlightTranslation } from "./TestFlightBuildNotes"
import TestFlightBuildScroll from "./TestFlightBuildScroll"
import { TestFlightHistoryCard, type HistoryCardMeasurement } from "./TestFlightHistoryCard"
import { TestFlightHistoryRequestFeedback } from "./TestFlightHistoryFeedback"
import TestFlightHistoryPage, { useTestFlightHistoryArtwork, type HistoryRow } from "./TestFlightHistoryPage"
import TestFlightVersionBuilds from "./TestFlightVersionBuilds"
import { createTestFlightBuildPreload, useTestFlightBuildRequest, useTestFlightVersionsRequest } from "./useTestFlightRequest"
import { tr } from "../../../localization"

function HistoryTextCard({ text, header, renderBody, translation, accentBackground, measurement }: {
  text?: string
  header?: VirtualNode
  renderBody: (notes: ReturnType<typeof useTestFlightNotes>) => VirtualNode
  translation?: Translation
  accentBackground?: CommonViewProps["background"]
  measurement?: HistoryCardMeasurement
}) {
  const notes = useTestFlightNotes(text, translation)
  return (
    <TestFlightHistoryCard accentBackground={accentBackground} measurement={measurement} fullWidth>
      <TestFlightBuildScroll translationAction={notes.action} header={header}>
        {renderBody(notes)}
      </TestFlightBuildScroll>
    </TestFlightHistoryCard>
  )
}

function LatestBuildCard({ account, app, build, preload, translation, accentBackground, measurement }: {
  account: string
  app: TestFlightApp
  build: TestFlightBuild
  preload?: ReturnType<typeof createTestFlightBuildPreload>
  translation?: Translation
  accentBackground?: CommonViewProps["background"]
  measurement?: HistoryCardMeasurement
}) {
  const details = readTestFlightBuildInfo(build, useTestFlightBuildRequest(account, app, build, preload))
  useEffect(details.start, [account, app, build, preload])
  return (
    <HistoryTextCard text={details.notes} translation={translation} accentBackground={accentBackground} measurement={measurement}
      header={<Text font="title3" fontWeight="semibold" monospacedDigit>{details.label}</Text>}
      renderBody={notes => <TestFlightBuildInfo details={details} notes={notes} />} />
  )
}

export default function TestFlightHistory({ account, app }: { account: string; app: TestFlightApp }) {
  const versions = useTestFlightVersionsRequest(account, app)
  const translation = useTestFlightTranslation()
  const artwork = useTestFlightHistoryArtwork(app.icon)
  const { state } = versions
  const loading = state.status === "loading"
  const latest = app.latest ?? app.unavailableLatest
  const preloadLatest = useMemo(() => latest && testFlightBuildNeedsDetails(latest)
    ? createTestFlightBuildPreload(account, app, latest) : undefined, [account, app, latest])
  const start = () => {
    versions.start()
    void preloadLatest?.().catch(() => {})
  }

  const rows: HistoryRow[] = []
  const description = app.description
  if (!loading && description) rows.push({ id: "app-description", render: measurement => (
    <VStack alignment="leading" spacing={12}>
      <Text font="headline" accessibilityAddTraits="isHeader">{tr("App 描述")}</Text>
      <HistoryTextCard text={description} translation={translation} accentBackground={artwork.accentBackground} measurement={measurement}
        header={app.providerName ? <Text font="title3" fontWeight="semibold" lineLimit={1}>{tr("开发者 · {0}", app.providerName)}</Text> : undefined}
        renderBody={notes => (
          <VStack alignment="leading" spacing={8} frame={{ maxWidth: "infinity", alignment: "leading" }}>
            {notes.text ? <TestFlightFadingText text={notes.text} /> : null}
            {notes.failed ? <Text font="footnote" foregroundStyle="secondaryLabel">{tr("无法翻译，已保留原文。")}</Text> : null}
          </VStack>
        )} />
    </VStack>
  ) })
  if (!loading) rows.push({ id: "latest-build", render: measurement => (
    <VStack alignment="leading" spacing={12}>
        <Text font="headline" accessibilityAddTraits="isHeader">{tr("最新构建")}</Text>
        {latest ? (
          <LatestBuildCard key={latest.id} account={account} app={app} build={latest} preload={preloadLatest}
            translation={translation} accentBackground={artwork.accentBackground} measurement={measurement} />
        ) : (
          <Text foregroundStyle="secondaryLabel">{tr("暂无最新构建信息")}</Text>
        )}
        <Text font="headline" padding={{ top: 8 }} accessibilityAddTraits="isHeader">{tr("构建历史")}</Text>
    </VStack>
  ) })
  if (state.status === "failed") rows.push({ id: "failure", render: () => (
    <TestFlightHistoryRequestFeedback message={state.message} retry={versions.reload} />
  ) })
  if (state.status === "ready") {
    if (!state.result.length) rows.push({ id: "empty", render: () => <EmptyState title={tr("暂无版本")} systemImage="clock" /> })
    for (const version of state.result) rows.push({ id: version, render: measurement => (
        <NavigationLink
          destination={<TestFlightVersionBuilds account={account} app={app} version={version} />}
          buttonStyle="plain"
        >
          <TestFlightHistoryCard accentBackground={artwork.accentBackground} measurement={measurement}>
            <HStack spacing={8} frame={{ minHeight: 44 }} contentShape="rect">
              <Text font="body" fontWeight="semibold" monospacedDigit>{version}</Text>
              <Spacer minLength={0} />
              <AppCardHistoryLabel iconOnly />
            </HStack>
          </TestFlightHistoryCard>
        </NavigationLink>
    ) })
  }

  return (
    <TestFlightHistoryPage
      title={tr("App 详情")} app={app} artwork={artwork} loading={loading}
      sweep={state.status === "ready" && state.result.length > 0}
      onAppear={start} translationHost={translation} rows={rows}
    />
  )
}
