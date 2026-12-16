import { HStack, VStack, useMemo, useRef } from "scripting"
import { AnimText } from "../../../components/AnimText"
import { AnimTextGlassBadge } from "../../../components/GlassBadge"
import type { MergedItem } from "../hooks/useDownloadItems"
import { tr } from "../../../localization"

const TITLE_FONT_SIZE = 14
const META_FONT_SIZE = 12

type DownloadStatsHeaderProps = {
  items: Observable<MergedItem[]>
}

export function DownloadStatsHeader({ items }: DownloadStatsHeaderProps) {
  const initialized = useRef(false)
  const initialCompletedIds = useRef(new Set<string>())
  const taskStatuses = useRef(new Map<string, string>())
  const value = items.value
  const key = value.map(item => `${item.id}:${item.source}:${item.status}`).join(",")
  const stats = value.reduce(
    (value, item) => ({
      total: value.total + 1,
      downloading: value.downloading + (item.status === "downloading" ? 1 : 0),
      cancelled: value.cancelled + (item.status === "paused" || (item.status === "cancelled" && item.installMode !== "stream") ? 1 : 0),
      queued: value.queued + (item.status === "queued" ? 1 : 0),
      failed: value.failed + (item.status === "failed" || item.status === "interrupted" ? 1 : 0),
    }),
    { total: 0, downloading: 0, cancelled: 0, queued: 0, failed: 0 }
  )

  const currentTasks = new Map(value.flatMap(item => item.source === "task" ? [[item.id, item.status]] : []))
  initialized.current ||= [...currentTasks].some(([id, status]) => {
    const previous = taskStatuses.current.get(id)
    return status === "completed" && previous !== undefined && previous !== "completed"
  })
  taskStatuses.current = currentTasks
  const completedItems = value.filter(item => item.status === "completed")
  if (!initialized.current) completedItems.forEach(item => initialCompletedIds.current.add(item.id))
  const completed = completedItems.filter(item => !initialCompletedIds.current.has(item.id)).length

  return useMemo(() => {
    return (
      <VStack alignment="leading" spacing={8}>
        <AnimText font={TITLE_FONT_SIZE} fontWeight="regular" foregroundStyle="label">
          {tr("应用列表")}</AnimText>

        <HStack spacing={6}>
          {!!stats.total && (
            <AnimTextGlassBadge font={META_FONT_SIZE} fontWeight="medium">
              {tr("共 {0} 项", stats.total)}
            </AnimTextGlassBadge>
          )}

          {stats.downloading > 0 && (
            <AnimTextGlassBadge style="info" showDot font={META_FONT_SIZE} fontWeight="medium" anim="numericTextCountsUp">
              {`${tr("下载中")} `}{stats.downloading}
            </AnimTextGlassBadge>
          )}

          {completed > 0 && (
            <AnimTextGlassBadge style="success" showDot font={META_FONT_SIZE} fontWeight="medium" anim="numericTextCountsUp">
              {`${tr("已完成")} `}{completed}
            </AnimTextGlassBadge>
          )}

          {stats.cancelled > 0 && (
            <AnimTextGlassBadge style="teal" showDot font={META_FONT_SIZE} fontWeight="medium" anim="numericTextCountsUp">
              {`${tr("已暂停")} `}{stats.cancelled}
            </AnimTextGlassBadge>
          )}

          {stats.queued > 0 && (
            <AnimTextGlassBadge style="warning" showDot font={META_FONT_SIZE} fontWeight="medium" anim="numericTextCountsUp">
              {`${tr("排队中")} `}{stats.queued}
            </AnimTextGlassBadge>
          )}

          {stats.failed > 0 && (
            <AnimTextGlassBadge style="error" showDot font={META_FONT_SIZE} fontWeight="medium" anim="numericTextCountsUp">
              {`${tr("失败")} `}{stats.failed}
            </AnimTextGlassBadge>
          )}
        </HStack>
      </VStack>
    )
  }, [key, completed])
}
