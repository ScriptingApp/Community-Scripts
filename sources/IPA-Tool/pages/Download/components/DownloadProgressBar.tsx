import { EmptyView, HStack, ProgressView, Spacer, useRef } from "scripting"
import { makeAppIconAccentColor } from "../../../components/AppIconStyle"
import { useProgress } from "../../../hooks/useAppsState"
import { formatSize } from "../../../utils"
import { AnimText } from "../../../components/AnimText"
import { tr } from "../../../localization"
import { displayError } from "../../../localization/feedback"

const tintColor = (colors?: RGBAColor[]) => makeAppIconAccentColor(colors, 1, "systemBlue")
const formatCompactSize = (size: number) =>
  formatSize(size).replace(/\s+/g, "").replace(/([KMGTP])B$/, "$1")

export default function DownloadProgress({
  id,
  status,
  installMode,
  errorMessage,
  dominantColors,
}: {
  id: string
  status: string
  installMode?: "stream"
  errorMessage?: string
  dominantColors?: RGBAColor[]
}) {
  const progress = useProgress(id, status)
  const data = useRef({ time: Date.now(), size: 0, speed: "0B/s" })

  if (status === "interrupted") return <AnimText foregroundStyle="secondaryLabel" lineLimit={1}>
    {displayError(errorMessage, "已中断")}
  </AnimText>
  if (status === "paused") return <AnimText foregroundStyle="secondaryLabel" lineLimit={1}>{tr("已暂停")}</AnimText>
  if (status === "cancelled" && installMode === "stream")
    return <AnimText foregroundStyle="secondaryLabel" lineLimit={1}>{tr("安装已取消")}</AnimText>
  if (status === "installing") return <AnimText lineLimit={1}>{tr("正在安装")}</AnimText>
  if (!progress) return <EmptyView />
  const { downloaded, total } = progress
  const diff = Date.now() - data.current.time
  if (status !== "downloading") {
    data.current.speed = "0B/s"
  } else if (diff >= 1000) {
    data.current.speed = `${formatCompactSize(
      ((downloaded - data.current.size) / diff) * 1000
    )}/s`
    data.current.time = Date.now()
    data.current.size = downloaded
  }


  return (
    <ProgressView
      value={downloaded}
      total={total}
      title={tr("任务进度")}
      label={<EmptyView />}
      currentValueLabel={
        <HStack alignment={"center"}>
          {status === "failed" ? (
            <AnimText
              foregroundStyle="systemRed"
              lineLimit={1}
              truncationMode="tail"
            >
              {displayError(errorMessage, "下载失败")}
            </AnimText>
          ) : (
            <>
              <AnimText anim="numericTextCountsUp">
                {formatCompactSize(downloaded)}/{formatCompactSize(total)}
              </AnimText>
              <Spacer />
              <AnimText anim="numericTextCountsUp">{data.current.speed}</AnimText>
            </>
          )}
        </HStack>
      }
      progressViewStyle="linear"
      tint={tintColor(dominantColors)}
    />
  )
}
