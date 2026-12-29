import { EmptyView, HStack, ProgressView, Spacer, Text, VStack, useMemo, useRef } from "scripting"
import { makeAppIconAccentColor } from "../../../components/AppIconStyle"
import { useProgress } from "../../../hooks/useAppsState"
import { formatCompactSize } from "../../../utils/formatSize"
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"

const detailStyle = { font: "footnote", foregroundStyle: "secondaryLabel", lineLimit: 1 } as const
const speedSampleInterval = 1_000
type TransferSample = { time: number; bytes: number; speed: number }

const sampleTransfer = (previous: TransferSample | null, bytes: number, time: number): TransferSample => {
  if (!previous || bytes < previous.bytes) return { time, bytes, speed: 0 }
  const elapsed = time - previous.time
  if (elapsed <= 0 || bytes === previous.bytes || (previous.speed > 0 && elapsed < speedSampleInterval)) return previous
  return { time, bytes, speed: (bytes - previous.bytes) * 1000 / elapsed }
}

export default function DownloadProgress({
  id,
  status,
  systemPauseLabel,
  installMode,
  errorMessage,
  dominantColors,
  shouldRefreshProgress,
}: {
  id: string
  status: string
  systemPauseLabel: string
  installMode?: "stream"
  errorMessage?: string
  dominantColors: RGBAColor[]
  shouldRefreshProgress?: () => boolean
}) {
  const { downloaded, total } = useProgress(id, status, 100, shouldRefreshProgress)
  const sample = useRef<TransferSample | null>(null)
  const tint = useMemo(() => makeAppIconAccentColor(dominantColors), [dominantColors])
  sample.current = status === "downloading" ? sampleTransfer(sample.current, downloaded, Date.now()) : null

  if (status === "systemPaused") return <Text {...detailStyle}>{systemPauseLabel}</Text>
  if (status === "paused" && !errorMessage) return <Text {...detailStyle}>{tr("已暂停")}</Text>
  if (status === "cancelled" && installMode === "stream")
    return <Text {...detailStyle}>{tr("安装已取消")}</Text>
  if (status === "installing") return <Text {...detailStyle}>{tr("正在安装")}</Text>
  const error = status === "interrupted" ? displayError(errorMessage, "已中断")
    : status === "failed" || status === "paused" ? displayError(errorMessage, "下载失败") : undefined
  const size = `${formatCompactSize(downloaded)} / ${total > 0 ? formatCompactSize(total) : "—"}`
  const speed = `${formatCompactSize(sample.current?.speed ?? 0)}/s`

  return (
    <VStack alignment="leading" spacing={3}>
      <ProgressView title={tr("任务进度")} value={total > 0 ? downloaded : 0} total={total || 1}
        progressViewStyle="linear" label={<EmptyView />} tint={tint} />
      {error ? (
        <Text {...detailStyle} foregroundStyle="systemRed" truncationMode="tail">{error}</Text>
      ) : (
        <HStack spacing={4}>
          <Text {...detailStyle} monospacedDigit>{size}</Text>
          <Spacer />
          <Text {...detailStyle} monospacedDigit>{speed}</Text>
        </HStack>
      )}
    </VStack>
  )
}
