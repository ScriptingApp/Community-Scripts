import { GeometryReader, Rectangle, useEffect, useRef, useState } from "scripting"
import type { BuildCardHeights, TestFlightBuildCardMotion } from "./motion/TestFlightBuildCardMotion"

function ReportDimension({ value, report }: { value: number; report: (value: number) => void }) {
  useEffect(() => {
    if (Number.isFinite(value) && value > 0) report(value)
  }, [value])
  return <Rectangle fill="clear" />
}

// Attach to the natural-size content, inside (not on) the clipped viewport.
export function TestFlightBuildSizeReader({ report }: {
  report: (value: number) => void
}) {
  return (
    <GeometryReader allowsHitTesting={false} accessibilityHidden>
      {geometry => <ReportDimension value={geometry.size.height} report={report} />}
    </GeometryReader>
  )
}

export function useTestFlightBuildCardHeight(motion: TestFlightBuildCardMotion, id: string, hasSummary: boolean) {
  const [expanded, setExpanded] = useState(() => motion.isSelected(id))
  const measured = useRef<{ summary?: number; detail?: number }>({})
  const [heights, setHeights] = useState<BuildCardHeights>({ detail: 0 })
  const showDetail = expanded || heights.detail > 0 || heights.closing === true

  useEffect(() => motion.observe(id, setHeights, setExpanded), [motion, id])
  useEffect(() => {
    if (!showDetail) measured.current.detail = undefined
    motion.measure(id, { ...measured.current, hasSummary })
  }, [motion, id, hasSummary, showDetail])

  const report = (part: "summary" | "detail", height: number) => {
    const previous = measured.current[part]
    if (previous !== undefined && Math.abs(previous - height) <= 0.25) return
    measured.current[part] = height
    motion.measure(id, { ...measured.current, hasSummary })
  }
  return {
    heights, showDetail, expanded,
    setSummary: (height: number) => report("summary", height),
    setDetail: (height: number) => report("detail", height),
  }
}
