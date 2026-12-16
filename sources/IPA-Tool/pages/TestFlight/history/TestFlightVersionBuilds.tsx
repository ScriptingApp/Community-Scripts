import { useEffect, useMemo } from "scripting"
import EmptyState from "../../../components/EmptyState"
import type { TestFlightApp } from "../../../services/api/testFlight"
import TestFlightBuildCard from "./TestFlightBuildCard"
import { createTestFlightBuildCardMotion } from "./motion/TestFlightBuildCardMotion"
import { useTestFlightTranslation } from "./TestFlightBuildNotes"
import { TestFlightHistoryRequestFeedback } from "./TestFlightHistoryFeedback"
import TestFlightHistoryPage, { useTestFlightHistoryArtwork, type HistoryRow } from "./TestFlightHistoryPage"
import { useTestFlightBuildsRequest } from "./useTestFlightRequest"
import { tr } from "../../../localization"

export default function TestFlightVersionBuilds({ account, app, version }: {
  account: string
  app: TestFlightApp
  version: string
}) {
  const builds = useTestFlightBuildsRequest(account, app, version)
  const translation = useTestFlightTranslation()
  const artwork = useTestFlightHistoryArtwork(app.icon)
  const { state } = builds
  const loading = state.status === "loading"
  const motion = useMemo(createTestFlightBuildCardMotion, [])
  useEffect(() => motion.stop, [motion])

  const rows: HistoryRow[] = state.status === "loading" ? [] : state.status === "failed" ? [{
    id: "failure", render: () => <TestFlightHistoryRequestFeedback message={state.message} retry={builds.reload} />,
  }] : state.result.length ? state.result.map(build => ({
    id: build.id,
    renderRow: (measurement, layout) => <TestFlightBuildCard key={build.id} layout={layout} account={account} app={app} build={build}
      translation={translation} accentBackground={artwork.accentBackground} measurement={measurement} motion={motion} />,
  })) : [{ id: "empty", render: () => <EmptyState title={tr("暂无构建")} systemImage="shippingbox" /> }]

  return (
    <TestFlightHistoryPage
      title={tr("版本 {0}", version)} app={app} artwork={artwork} compact staggerLongLists swipeActionsContainer loading={loading}
      sweep={state.status === "ready" && state.result.length > 0}
      onAppear={builds.start} translationHost={translation} rows={rows}
    />
  )
}
