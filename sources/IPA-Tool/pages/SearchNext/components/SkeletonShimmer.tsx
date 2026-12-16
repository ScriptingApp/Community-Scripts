import { EnvironmentValuesReader, GeometryReader, Rectangle, ZStack, useEffect, useRef, useState } from "scripting"
import { makeSweepGradient } from "../../../shaders/sweepProfile"
import { useSearchSweepLightShader } from "../../../shaders/useLightLibrary"
import type { SearchCard } from "../model/searchCards"

const shimmerDelayMs = 1_500
const sweepDuration = 2.2
const sweepPauseMs = 1_000
const daylightHighlight = { color: "#F4F8FF", exposureAdjust: 0.28, headroom: 1.25 } as const
const fallbackSweep = {
  light: makeSweepGradient([229, 238, 255], 0.32),
  dark: makeSweepGradient([229, 238, 255], 0.28),
}
const diagonalSweep = (dark: boolean, width: number, height: number) => {
  const aspect = width / Math.max(1, height)
  const tilt = 0.31 * aspect
  const horizontal = 0.5 / (1 + tilt * tilt)
  const vertical = horizontal * tilt * aspect
  return {
    ...fallbackSweep[dark ? "dark" : "light"],
    startPoint: { x: 0.5 - horizontal, y: 0.5 - vertical },
    endPoint: { x: 0.5 + horizontal, y: 0.5 + vertical },
  }
}

interface ShimmerBandProps {
  isWaiting: () => boolean
  onFinish: () => void
  width: number
  height: number
  dark: boolean
}

function ShimmerBand({ width, height, dark, isWaiting, onFinish }: ShimmerBandProps) {
  const shader = useSearchSweepLightShader(dark)
  const bandWidth = Math.min(260, width * 0.52)
  const travel = (width + bandWidth) / 2
  const [moving, setMoving] = useState(false)
  const generation = useRef(0)
  const play = async () => {
    const run = ++generation.current
    try {
      while (generation.current === run && isWaiting()) {
        await withAnimation(Animation.linear(sweepDuration), "removed", () => setMoving(true))
        if (generation.current !== run || !isWaiting()) break
        await withAnimation(Animation.linear(0), "removed", () => setMoving(false))
        if (generation.current !== run || !isWaiting()) break
        await new Promise<void>(resolve => setTimeout(resolve, sweepPauseMs))
      }
    } finally {
      if (generation.current === run) onFinish()
    }
  }

  if (shader === undefined) return null

  const hdrMask = !dark && shader ? <Rectangle fill="white" colorEffect={{ shader }} /> : undefined
  return (
    <ZStack frame={{ width, height }}>
      <Rectangle
        fill={hdrMask ? daylightHighlight : diagonalSweep(dark, bandWidth, height)}
        colorEffect={!hdrMask && shader ? { shader } : undefined}
        mask={hdrMask}
        frame={{ width: bandWidth, height }}
        offset={{ x: moving ? -travel : travel, y: 0 }}
        onAppear={() => { void play().catch(() => {}) }}
        onDisappear={() => {
          generation.current += 1
          setMoving(false)
        }}
      />
    </ZStack>
  )
}

export default function SkeletonShimmer({ card }: { card: Pick<SearchCard, "isWaiting"> }) {
  const [sweeping, setSweeping] = useState(false)

  useEffect(() => {
    if (!card.isWaiting()) return
    const timer = setTimeout(() => {
      if (card.isWaiting()) setSweeping(true)
    }, shimmerDelayMs)
    return () => clearTimeout(timer)
  }, [card])

  return (
    <ZStack
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      clipShape={{
        type: "rect",
        cornerRadius: 20,
        style: "continuous",
      }}
      clipped={true}
      allowsHitTesting={false}
      accessibilityHidden
    >
      {sweeping ? (
        <GeometryReader>
          {(proxy) => (
            <EnvironmentValuesReader keys={["colorScheme"]}>
              {({ colorScheme }) => (
                <ShimmerBand
                  width={proxy.size.width}
                  height={proxy.size.height}
                  dark={colorScheme === "dark"}
                  isWaiting={card.isWaiting}
                  onFinish={() => setSweeping(false)}
                />
              )}
            </EnvironmentValuesReader>
          )}
        </GeometryReader>
      ) : null}
    </ZStack>
  )
}
