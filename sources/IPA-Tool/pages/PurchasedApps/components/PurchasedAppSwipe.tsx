import { Button, VStack, type VirtualNode, type VStackProps } from "scripting"
import { stackSwipeActionAppearance } from "../../../components/SwipeActionStyle"
import { getAppState, useAppsHook, type DownloadTaskState } from "../../../hooks/useAppsState"
import { removeDownloadTask } from "../../../services/downloadService"
import { tr } from "../../../localization"

const canRemove = (task: Partial<DownloadTaskState> | undefined, id: string, account: string) =>
  task?.down?.id === id && !task.down.tf && !!account && task.down.accountEmail === account &&
  (task.status === "queued" || task.status === "downloading" || task.status === "cancelled" || task.status === "failed" ||
    (task.down.installMode === "stream" && (task.status === "paused" || task.status === "systemPaused" || task.status === "interrupted")))

export default function PurchasedAppSwipe({ id, account, downloadAction, children }: Pick<VStackProps, "children"> & {
  id: string
  account: string
  downloadAction?: VirtualNode
}) {
  const removable = useAppsHook.useSelector(tasks => canRemove(tasks[id], id, account))
  const remove = () => {
    if (canRemove(getAppState(id), id, account)) removeDownloadTask(id)
  }
  const actions = [
    ...(removable ? [<Button {...stackSwipeActionAppearance("trash")} tint="systemRed"
      accessibilityLabel={tr("删除下载任务")} action={remove} />] : []),
    ...(downloadAction ? [downloadAction] : []),
  ]

  return (
    <VStack transition={Transition.opacity()} trailingSwipeActions={actions.length ? { allowsFullSwipe: false, actions } : undefined}>
      {children}
    </VStack>
  )
}
