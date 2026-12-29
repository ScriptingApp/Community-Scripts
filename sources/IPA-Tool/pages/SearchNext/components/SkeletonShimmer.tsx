import { GeometryReader, Rectangle, useColorScheme, useEffect, useMemo, useState } from "scripting"
import { makeSweepGradient } from "../../../shaders/sweepProfile"

const sweepDuration = 0.9
const sweepPause = 1.4

const sweepFill = {
  light: makeSweepGradient([255, 255, 255], 0.5),
  dark: makeSweepGradient([229, 238, 255], 0.28),
}

export default function SkeletonShimmer({ cornerRadius }: { cornerRadius: number }) {
  const colorScheme = useColorScheme()
  const [moving, setMoving] = useState(false)
  const animation = useMemo(() => Animation.linear(sweepDuration + sweepPause).repeatForever(false), [])

  useEffect(() => {
    const start = setTimeout(() => setMoving(true), 48)
    return () => clearTimeout(start)
  }, [])

  return (
    <GeometryReader
      clipShape={{ type: "rect", cornerRadius, style: "continuous" }}
      allowsHitTesting={false}
      accessibilityHidden
    >
      {({ size: { width, height } }) => {
        const bandWidth = Math.min(160, width * 0.52)
        const offscreenTravel = (width + bandWidth) * (sweepPause / sweepDuration)
        return (
          <Rectangle
            fill={sweepFill[colorScheme === "dark" ? "dark" : "light"]}
            frame={{ width: bandWidth, height }}
            position={{ x: moving ? -bandWidth / 2 - offscreenTravel : width + bandWidth / 2, y: height / 2 }}
            animation={{ animation, value: moving }}
          />
        )
      }}
    </GeometryReader>
  )
}
