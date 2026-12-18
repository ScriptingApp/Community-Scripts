import {
  GeometryReader, Path2D, Rectangle, ZStack, useColorScheme, useEffect, useRef, useState,
  type Rect,
} from "scripting"
import { compatibleHDRColor } from "../../../../polyfill/hdrColor"
import { shaderColorEffect, type ShaderValue } from "../../../../polyfill/shader"
import type { HistoryArrivalHandoff } from "./TestFlightHistoryMotion"
import { testFlightSweepColors } from "./TestFlightIconBeamColor"
import { makeSweepGradient } from "../../../../shaders/sweepProfile"
import { useSweepLightShader } from "../../../../shaders/useLightLibrary"

export const historyCardRadius = 20
// Use global coordinates on both sides of the native List cell hosting boundary.
export const historySweepSpace = "global" as const
export const createHistorySweepMask = () => {
  const observers = new Set<() => void>()
  const registry = {
    cards: new Map<number, Rect>(),
    nextCard: 0,
    firstCard: undefined as number | undefined,
    onChange: undefined as (() => void) | undefined,
    active: true,
    observeFinish: (stop: () => void) => {
      observers.add(stop)
      return () => { observers.delete(stop) }
    },
    finish: () => {
      registry.active = false
      registry.onChange = undefined
      registry.cards.clear()
      registry.firstCard = undefined
      for (const stop of observers) stop()
      observers.clear()
    },
  }
  return registry
}
export type HistorySweepMask = ReturnType<typeof createHistorySweepMask>

function SweepCardFrame({ registry, bounds, first }: { registry: HistorySweepMask; bounds: Rect; first: boolean }) {
  const [card] = useState(() => registry.nextCard++)
  const { x, y, width, height } = bounds
  useEffect(() => {
    if (!registry.active) return
    if ([x, y, width, height].every(Number.isFinite) && width > 0 && height > 0) {
      registry.cards.set(card, { x, y, width, height })
      if (first) registry.firstCard = card
    } else {
      registry.cards.delete(card)
      if (registry.firstCard === card) registry.firstCard = undefined
    }
    registry.onChange?.()
  }, [registry, card, first, x, y, width, height])
  useEffect(() => () => {
    registry.cards.delete(card)
    if (registry.firstCard === card) registry.firstCard = undefined
    registry.onChange?.()
  }, [registry, card])
  return <Rectangle fill="clear" />
}

export function TestFlightSweepCardMeasurement({ registry, first }: { registry: HistorySweepMask; first: boolean }) {
  const [, setFinished] = useState<HistorySweepMask>()
  useEffect(() => {
    if (registry.active) return registry.observeFinish(() => setFinished(registry))
  }, [registry])
  if (!registry.active) return null
  return (
    <GeometryReader coordinateSpaces={[historySweepSpace]} allowsHitTesting={false} accessibilityHidden>
      {geometry => <SweepCardFrame registry={registry} bounds={geometry.frame(historySweepSpace)} first={first} />}
    </GeometryReader>
  )
}

const sweepDuration = 0.92
const sweepAngle = 14
const sweepProfile = makeSweepGradient([255, 255, 255], 1)

const createCardMaskPath = (mask: HistorySweepMask, { x, y }: Rect) => {
  const path = new Path2D()
  for (const card of mask.cards.values()) {
    path.addRoundedRect({
      rect: { x: card.x - x, y: card.y - y, width: card.width, height: card.height },
      cornerRadius: historyCardRadius,
      style: "continuous",
    })
  }
  return path
}

export function TestFlightListSweepLayer({ viewport, registry, loading, bindSweep, waitForFirstCard = false }: {
  viewport: Rect
  registry: HistorySweepMask
  loading: boolean
  bindSweep: HistoryArrivalHandoff["bindSweep"]
  waitForFirstCard?: boolean
}) {
  const [finish, setFinish] = useState<() => void>()
  const shader = useSweepLightShader(loading || !!finish)
  useEffect(() => bindSweep(next => setFinish(() => next)), [bindSweep])
  useEffect(() => {
    if (loading) setFinish(undefined)
  }, [loading])
  return (
    <ZStack allowsHitTesting={false} accessibilityHidden>
      {!loading && finish ? <TestFlightListSweep viewport={viewport} registry={registry} shader={shader} waitForFirstCard={waitForFirstCard} onFinish={() => {
        finish()
        setFinish(undefined)
      }} /> : null}
    </ZStack>
  )
}

function TestFlightListSweep({ viewport, registry, shader, waitForFirstCard, onFinish }: {
  viewport: Rect
  registry: HistorySweepMask
  shader?: ShaderValue
  waitForFirstCard: boolean
  onFinish: () => void
}) {
  const appearance = useColorScheme()
  const [moving, setMoving] = useState(false)
  const started = useRef(false)
  const subscription = useRef<() => void>()
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const onChange = () => setRevision(previous => previous + 1)
    subscription.current = onChange
    registry.onChange = onChange
    onChange() // Catch measurements made between rendering and subscribing.
    return () => {
      subscription.current = undefined
      if (registry.onChange === onChange) registry.onChange = undefined
    }
  }, [registry])
  const sweep = async () => {
    if (started.current || !subscription.current) return
    const current = subscription.current
    started.current = true
    try {
      await withAnimation(Animation.linear(sweepDuration), "removed", () => setMoving(true))
    } finally {
      if (subscription.current === current) onFinish()
    }
  }

  const { width, height } = viewport
  if (!revision || width <= 0 || height <= 0) return null
  if (waitForFirstCard && !started.current && registry.firstCard === undefined) return null

  const tilt = sweepAngle * Math.PI / 180
  const thickness = Math.min(160, Math.max(82, width * 0.22))
  const length = height / Math.cos(tilt) + thickness * Math.tan(tilt) + 4
  const travel = (width + length * Math.sin(tilt) + thickness * Math.cos(tilt)) / 2 + 4
  const bandFrame = { width: thickness, height: length }

  return (
    <ZStack
      frame={{ width, height }}
      clipShape={createCardMaskPath(registry, viewport)}
      onAppear={() => { void sweep().catch(() => {}) }}
      allowsHitTesting={false}
      accessibilityHidden
    >
      <Rectangle
        fill={appearance === "dark"
          ? { color: testFlightSweepColors.dark, opacity: 0.48 }
          : compatibleHDRColor({ color: testFlightSweepColors.light, opacity: 0.9, exposureAdjust: 0.9, headroom: 1.9 })}
        mask={shader ? <Rectangle fill="white" {...shaderColorEffect(shader)} /> : <Rectangle fill={sweepProfile} />}
        frame={bandFrame}
        rotationEffect={sweepAngle}
        offset={{ x: moving ? -travel : travel, y: 0 }}
      />
    </ZStack>
  )
}
