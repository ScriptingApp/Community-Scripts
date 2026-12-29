import { EmptyView, Gauge } from "scripting"
import { useProgress } from "../hooks/useAppsState"

interface ProgressRingProps {
  id: string
  status?: string
  transition?: Transition
}

export default function ProgressRing({ id, status, transition }: ProgressRingProps) {
  // 暂停只阻止后续写入，已提交的写入仍可能确认进度。
  const progress = useProgress(id, status === "paused" || status === "systemPaused" ? undefined : status)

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
