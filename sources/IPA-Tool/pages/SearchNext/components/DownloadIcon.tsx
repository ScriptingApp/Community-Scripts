// File: pages/SearchNext/components/DownloadIcon.tsx
import {
  ZStack,
  Image,
  Gauge,
  Text,
  useEffect,
  EmptyView,
  useState,
} from "scripting"
import { WaitingRotation } from "../../../components/WaitingRotation"
import { useAppsHook } from "../../../hooks"
import type { DownloadTaskState } from "../../../hooks/useAppsState"
import ProgressRing from "./ProgressRing"
import { tr } from "../../../localization"

export const downloadIconLayout = {
  frame: { width: 15, height: 15 },
  padding: { trailing: 10, leading: 0, vertical: 0 },
}

interface DownloadIconProps {
  id: string
  account?: string
  preparing?: boolean
  idleLabel?: string
}

/**
 * 下载图标组件
 * 封装了带进度环的下载图标，使用固定配置
 */
const DownloadIcon = ({ id, account, preparing, idleLabel }: DownloadIconProps) => {
  const appState = useAppsHook.useSelector(state => state?.[id] as DownloadTaskState | undefined)
  const matchesAccount = account === undefined || appState?.down?.accountEmail?.trim().toLowerCase() === account.trim().toLowerCase()
  const nextStatus = matchesAccount ? appState?.status ?? "pending" : "pending"
  const [status, setStatus] = useState(nextStatus)

  useEffect(() => {
    void withAnimation(Animation.smooth({ duration: 0.2 }), () => setStatus(nextStatus))
  }, [nextStatus])

  const transition = Transition.opacity()
  const isFetching = preparing || nextStatus === "fetching" || nextStatus === "installing" ||
    status === "fetching" || status === "installing"
  const isQueued = status === "queued"
  const canResume = status === "cancelled" || status === "paused"
  const showsProgress = status === "downloading" || canResume
  const symbolScale = showsProgress ? 0.6 : 1.3

  if (idleLabel && !isFetching && !isQueued && !showsProgress)
    return <Text font="subheadline" fontWeight="semibold" foregroundStyle="systemBlue" lineLimit={1}>{idleLabel}</Text>

  return (
    <ZStack {...downloadIconLayout}>

      {
        !isFetching && showsProgress && <ProgressRing scaleEffect={1.1} id={id} status={status} contentTransition="symbolEffectAppear" transition={transition} />
      }

      {isFetching && (
        <WaitingRotation transition={transition}>
          <Gauge tint="systemBlue" scaleEffect={0.41} label={<EmptyView />}
            gaugeStyle="accessoryCircularCapacity" value={0.75} />
        </WaitingRotation>
      )}

      {
        !isFetching && <Image
          systemName={isQueued ? "clock.fill" : showsProgress ? (canResume ? "play.fill" : "pause.fill") : "icloud.and.arrow.down"}
          scaleEffect={symbolScale}
          tint={isQueued ? "systemOrange" : "systemBlue"}
          accessibilityLabel={isQueued ? tr("排队中") : undefined}
          transition={transition}
          contentTransition="symbolEffect"
          symbolEffect={{ effect: "bounce", value: status }}
        />
      }

    </ZStack>
  )
}

export default DownloadIcon
