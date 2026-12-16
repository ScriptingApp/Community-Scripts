import {
  ForEach,
  GeometryReader,
  LazyVStack,
  Rectangle,
  ScrollView,
  Spacer,
  VStack,
  ZStack,
  gradient,
  useMemo,
  useObservable,
  type CommonViewProps,
  type VStackProps,
  type VirtualNode,
} from "scripting"
import { makeAppIconBackgroundTintColor, pickAppIconBackgroundColor } from "../../../components/AppIconStyle"
import { PageBackground } from "../../../components/EditableGlassListPipeline"
import { AppConfig } from "../../../constants/AppConfig"
import { useCachedAppIcon } from "../../../hooks/useCachedAppIcon"
import type { TestFlightApp } from "../../../services/api/testFlight"
import type { HistoryCardMeasurement } from "./TestFlightHistoryCard"
import {
  createHistorySweepMask, historySweepSpace, TestFlightListSweepLayer, TestFlightSweepCardMeasurement,
  type HistorySweepMask,
} from "./motion/TestFlightHistoryLight"
import { createHistoryArrivalHandoff, historyPageInset, TestFlightHistoryHeader, useTestFlightHistoryRows, type HistoryArrivalHandoff } from "./motion/TestFlightHistoryMotion"

const rowSpacing = 12
const horizontalInset = 24
const bottomInset = 24

export type HistoryRowLayout = Pick<VStackProps, "spacing" | "alignment"> & Pick<CommonViewProps, "frame" | "transition"> & { key: string }
export type HistoryRow = { id: string } & (
  { render: (measurement: HistoryCardMeasurement) => VirtualNode; renderRow?: never } |
  { renderRow: (measurement: HistoryCardMeasurement, layout: HistoryRowLayout) => VirtualNode; render?: never }
)
export const useTestFlightHistoryArtwork = (iconUrl?: string) => {
  const icon = useCachedAppIcon(iconUrl)
  const showAccent = AppConfig.appearance.appIconAccent
  const color = showAccent ? pickAppIconBackgroundColor(icon.dominantColors) : null
  return {
    image: icon.image,
    accentBackground: showAccent ? icon.background : undefined,
    pageTint: color ? makeAppIconBackgroundTintColor(color) : null,
  }
}

function TestFlightHistoryRows({ rows, loading, sweep, registry, bindRows, showSweep, staggerLongLists }: {
  rows: HistoryRow[]
  loading: boolean
  sweep: boolean
  registry: HistorySweepMask
  staggerLongLists: boolean
} & Pick<HistoryArrivalHandoff, "bindRows" | "showSweep">) {
  const entries = rows.map(({ id }) => ({ id }))
  const { items, measureOnArrival } = useTestFlightHistoryRows(loading, entries, bindRows, allowSweep => {
    if (allowSweep && sweep) showSweep(registry.finish)
    else registry.finish()
  }, staggerLongLists)
  const byId = new Map(rows.map(row => [row.id, row]))
  return (
    <ForEach
      data={items}
      builder={(entry, index) => {
        const measurement = sweep && measureOnArrival
          ? <TestFlightSweepCardMeasurement registry={registry} first={index === 0} /> : undefined
        const row = byId.get(entry.id)
        const layout: HistoryRowLayout = {
          key: entry.id,
          spacing: rowSpacing,
          alignment: "leading",
          frame: { maxWidth: "infinity", alignment: "leading" },
          transition: Transition.opacity(),
        }
        if (row?.renderRow) return row.renderRow(measurement, layout)
        return <VStack {...layout}>{row?.render(measurement)}</VStack>
      }}
    />
  )
}

export default function TestFlightHistoryPage({
  title, app, artwork, loading, sweep, compact = false, staggerLongLists = false, swipeActionsContainer, onAppear, translationHost, rows,
}: {
  title: string
  app: TestFlightApp
  artwork: ReturnType<typeof useTestFlightHistoryArtwork>
  loading: boolean
  sweep: boolean
  compact?: boolean
  staggerLongLists?: boolean
  swipeActionsContainer?: boolean
  onAppear: () => void
  translationHost?: Translation
  rows: HistoryRow[]
}) {
  const { image, pageTint } = artwork
  const registry = useMemo(createHistorySweepMask, [loading])
  const handoff = useMemo(createHistoryArrivalHandoff, [])
  const visibleRow = useObservable<string | null>(null)
  return (
    <ZStack
      navigationTitle={title} navigationBarTitleDisplayMode="inline" onAppear={onAppear} translationHost={translationHost}
    >
      <PageBackground />
      {pageTint ? (
        <VStack spacing={0} allowsHitTesting={false} accessibilityHidden>
          <Rectangle
            fill={gradient("linear", {
              colors: [pageTint, "clear"],
              startPoint: "top",
              endPoint: "bottom",
            })}
            frame={{ height: 188 }}
          />
          <Spacer minLength={0} />
        </VStack>
      ) : null}
      <GeometryReader>
        {geometry => (
          <ZStack overlay={
            <GeometryReader coordinateSpaces={[historySweepSpace]} allowsHitTesting={false} accessibilityHidden>
              {overlay => <TestFlightListSweepLayer
                viewport={overlay.frame(historySweepSpace)} registry={registry} loading={loading} bindSweep={handoff.bindSweep}
                waitForFirstCard={staggerLongLists}
              />}
            </GeometryReader>
          }>
            <ScrollView allowsHitTesting={!loading} scrollBounceBehavior="basedOnSize"
              scrollPosition={compact ? undefined : visibleRow}>
              <LazyVStack
                alignment="leading"
                spacing={rowSpacing}
                scrollTargetLayout={!compact}
                swipeActionsContainer={swipeActionsContainer}
                padding={{ horizontal: horizontalInset, top: historyPageInset, bottom: bottomInset }}
              >
                <TestFlightHistoryHeader
                  key="identity" name={app.name} image={image} iconUrl={app.icon} compact={compact} loading={loading}
                  width={geometry.size.width} height={geometry.size.height} onLanded={handoff.revealRows}
                />
                <TestFlightHistoryRows
                  rows={rows} loading={loading} sweep={sweep} registry={registry}
                  bindRows={handoff.bindRows} showSweep={handoff.showSweep} staggerLongLists={staggerLongLists}
                />
              </LazyVStack>
            </ScrollView>
          </ZStack>
        )}
      </GeometryReader>
    </ZStack>
  )
}
