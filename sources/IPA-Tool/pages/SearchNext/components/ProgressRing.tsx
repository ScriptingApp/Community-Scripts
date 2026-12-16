import { EmptyView, Gauge } from "scripting"
import { useProgress } from "../../../hooks/useAppsState"

interface ProgressRingProps {
  id: string
  status?: string
  transition?: Transition
}

export default function ProgressRing({ id, status, transition }: ProgressRingProps) {
  const progress = useProgress(id, status)

  return (
    <Gauge
      transition={transition}
      tint="systemBlue"
      scaleEffect={0.41}
      label={<EmptyView />}
      gaugeStyle="accessoryCircularCapacity"
      value={progress?.percent ?? 0}
    />
  )
}
