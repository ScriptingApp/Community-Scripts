import { HStack, VStack, useEffect, useMemo, useRef, useState } from "scripting"
import { AnimText } from "../../../components/AnimText"
import { AnimTextGlassBadge } from "../../../components/GlassBadge"
import type { MergedItem } from "../hooks/useDownloadItems"
import { tr, type AppLanguage } from "../../../localization"

const TITLE_FONT_SIZE = 14
const META_FONT_SIZE = 12

type DownloadStatsHeaderProps = {
  items: Observable<MergedItem[]>
  language?: AppLanguage
}

export function DownloadStatsHeader({ items, language }: DownloadStatsHeaderProps) {
  const initialized = useRef(false)
  const initialCompletedIds = useRef(new Set<string>())
  const taskStatuses = useRef(new Map<string, string>())
  const [value, setValue] = useState(() => items.value)
  useEffect(() => {
    const update = (next: MergedItem[]) => setValue(next)
    items.subscribe(update)
    if (items.value !== value) update(items.value)
    return () => items.unsubscribe(update)
  }, [items])

  const stats = useMemo(() => {
    const counts = { total: value.length, downloading: 0, completed: 0, paused: 0, queued: 0, failed: 0 }
    const statuses = new Map<string, string>()
    for (const item of value) {
      const previous = taskStatuses.current.get(item.id)
      if (item.source === "task") {
        statuses.set(item.id, item.status)
        initialized.current ||= item.status === "completed" && previous !== undefined && previous !== "completed"
      }
      if (item.status === "downloading") counts.downloading += 1
      if (item.status === "paused" || item.status === "systemPaused" ||
          (item.status === "cancelled" && item.installMode !== "stream")) counts.paused += 1
      if (item.status === "queued") counts.queued += 1
      if (item.status === "failed" || item.status === "interrupted") counts.failed += 1
    }
    taskStatuses.current = statuses
    for (const item of value) {
      if (item.status !== "completed") continue
      if (!initialized.current) initialCompletedIds.current.add(item.id)
      if (!initialCompletedIds.current.has(item.id)) counts.completed += 1
    }
    return counts
  }, [value])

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

          {stats.completed > 0 && (
            <AnimTextGlassBadge style="success" showDot font={META_FONT_SIZE} fontWeight="medium" anim="numericTextCountsUp">
              {`${tr("已完成")} `}{stats.completed}
            </AnimTextGlassBadge>
          )}

          {stats.paused > 0 && (
            <AnimTextGlassBadge style="teal" showDot font={META_FONT_SIZE} fontWeight="medium" anim="numericTextCountsUp">
              {`${tr("已暂停")} `}{stats.paused}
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
  }, [language, stats.total, stats.downloading, stats.completed, stats.paused, stats.queued, stats.failed])
}
