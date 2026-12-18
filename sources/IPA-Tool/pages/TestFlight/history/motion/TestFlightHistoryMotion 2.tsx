import { Image, ProgressView, Rectangle, Text, VStack, ZStack, useEffect, useObservable, useRef, useState } from "scripting"
import { TestFlightIconEdgeLight } from "./TestFlightIconEdgeLight"
import { tr } from "../../../../localization"

export const historyPageInset = 16
const historyIconSize = (compact: boolean, height: number) => height < 235 ? 52 : compact ? 72 : 96
const historyHeaderHeight = (compact: boolean, height: number) => historyIconSize(compact, height) + 64
const nextRowStart = (delayMs: number) => new Promise<void>(resolve => setTimeout(resolve, delayMs))

export const createHistoryArrivalHandoff = () => {
  let revealRows: (() => void) | undefined
  let showSweep: ((finish: () => void) => void) | undefined
  return {
    revealRows: () => revealRows?.(),
    showSweep: (finish: () => void) => showSweep ? showSweep(finish) : finish(),
    bindRows: (reveal: () => void) => {
      revealRows = reveal
      return () => { if (revealRows === reveal) revealRows = undefined }
    },
    bindSweep: (show: (finish: () => void) => void) => {
      showSweep = show
      return () => { if (showSweep === show) showSweep = undefined }
    },
  }
}

export type HistoryArrivalHandoff = ReturnType<typeof createHistoryArrivalHandoff>

export const useTestFlightHistoryRows = (
  loading: boolean, entries: { id: string }[],
  bindRows: HistoryArrivalHandoff["bindRows"], onArrived: (allowSweep: boolean) => void,
  staggerLongLists: boolean,
) => {
  const items = useObservable(() => loading ? [] : entries)
  const waitsForLanding = useRef(loading)
  const current = useRef({ entries, onArrived })
  current.current = { entries, onArrived }

  useEffect(() => {
    if (loading) {
      waitsForLanding.current = true
      if (items.value.length) items.setValue([])
      return
    }
    if (!waitsForLanding.current) return

    let active = true
    let started = false
    const reveal = async () => {
      if (!active || started) return
      started = true
      const { entries, onArrived } = current.current
      try {
        const staggerLimit = 15
        if (entries.length > staggerLimit && !staggerLongLists) {
          items.setValue(entries)
        } else {
          const animations: Promise<void>[] = []
          for (const entry of entries.slice(0, staggerLimit)) {
            if (animations.length) await nextRowStart(staggerLongLists ? 80 : 100)
            if (!active) return
            animations.push(withAnimation(Animation.easeOut(0.28), "removed", () => {
              items.setValue([...items.value, entry])
            }).catch(() => {}))
          }
          await Promise.all(animations)
          if (!active) return
          if (entries.length > staggerLimit) items.setValue(entries)
        }
        if (!active) return
        onArrived(true)
      } catch {
        if (!active) return
        items.setValue(entries)
        onArrived(false)
      }
    }
    const unbindRows = bindRows(() => { void reveal() })
    return () => {
      active = false
      unbindRows()
    }
  }, [loading, bindRows, items, staggerLongLists])

  return { items, measureOnArrival: waitsForLanding.current }
}

export function TestFlightHistoryHeader({ name, image, iconUrl, compact, loading, width, height, onLanded }: {
  name: string
  image?: UIImage | null
  iconUrl?: string
  compact: boolean
  loading: boolean
  width: number
  height: number
  onLanded: () => void
}) {
  const [centered, setCentered] = useState(loading)
  const landing = useRef<symbol>()
  useEffect(() => {
    if (!loading) return
    landing.current = undefined
    setCentered(true)
  }, [loading])
  useEffect(() => () => { landing.current = undefined }, [])
  const land = async () => {
    if (loading || !centered || landing.current) return
    const token = Symbol()
    landing.current = token
    try {
      await withAnimation(Animation.smooth({ duration: 0.46 }), "removed", () => setCentered(false))
    } catch {
      if (landing.current === token) setCentered(false)
    }
    if (landing.current === token) onLanded()
  }

  const iconSize = historyIconSize(compact, height)
  const iconRadius = compact ? 14 : 21
  const artwork = image ? { image } : iconUrl ? { imageUrl: iconUrl } : null
  const headerHeight = historyHeaderHeight(compact, height)
  const heroScale = Math.max(1, Math.min(152 / iconSize, (height - 72) / headerHeight))
  const enlarged = loading || centered
  const scale = enlarged ? heroScale : 1
  const displacement = Math.max(0, (height - headerHeight) / 2 - historyPageInset)

  return (
    <ZStack
      frame={{ maxWidth: "infinity", minHeight: headerHeight, alignment: "center" }}
      offset={{ x: 0, y: enlarged ? displacement : 0 }}
    >
      <ZStack>
        <VStack
          spacing={12}
          frame={{ maxWidth: Math.max(0, (width - 48) / scale) }}
          scaleEffect={scale}
        >
          <ZStack frame={{ width: iconSize, height: iconSize }}>
            {artwork ? (
              <Image
                {...artwork}
                resizable
                frame={{ width: iconSize, height: iconSize }}
                clipShape={{ type: "rect", cornerRadius: iconRadius, style: "continuous" }}
                accessibilityHidden
              />
            ) : null}
            {loading ? <TestFlightIconEdgeLight size={iconSize} radius={iconRadius} /> : null}
          </ZStack>
          <Text font={compact ? "title3" : "title2"} fontWeight="bold" lineLimit={1} truncationMode="tail" accessibilityAddTraits="isHeader">{name}</Text>
        </VStack>
        <ProgressView
          progressViewStyle="circular"
          accessibilityLabel={tr("正在加载版本")}
          accessibilityHidden={!loading}
          opacity={loading ? 1 : 0}
          offset={{ x: 0, y: Math.min(headerHeight * heroScale / 2 + 8, Math.max(0, height / 2 - 16)) }}
        />
      </ZStack>
      {!loading ? (
        <Rectangle
          fill="clear" frame={{ width: 1, height: 1 }} allowsHitTesting={false} accessibilityHidden
          onAppear={() => { void land() }}
        />
      ) : null}
    </ZStack>
  )
}
