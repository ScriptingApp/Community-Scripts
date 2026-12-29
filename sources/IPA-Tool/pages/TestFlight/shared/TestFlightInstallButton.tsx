import { AbortController, Button, Image, ZStack, useCallback, useRef, useState, type VirtualNode } from "scripting"
import { useAppsHook, type DownloadTasksState } from "../../../hooks/useAppsState"
import type { DownloadStatus } from "../../../modules/download"
import {
  enqueueTestFlightStream,
  canRequestTestFlightBuild,
  supportsTestFlightIPADownload,
  testFlightDownloadIdentity,
  useTestFlightStreamPreparation,
  type TestFlightApp,
  type TestFlightBuild,
  type TestFlightEnvironment,
} from "../../../services/api/testFlight"
import { downloadTaskKey } from "../../../utils/downloadPaths"
import DownloadIcon, { downloadIconLayout } from "../../../components/DownloadIcon"
import { tr } from "../../../localization"
import { displayError, showAlert } from "../../../localization/feedback"
import { activeTestFlightDownloadOwner, downloadTestFlightPackage, matchingTestFlightDownloadAccount } from "./TestFlightDownloadSwipe"
import { getTestFlightDownloadEnvironment, useTestFlightDownloadEnvironment } from "../../../hooks/useTestFlightPreferences"
import { downloadAccountPopover } from "./TestFlightDownloadAccountPicker"
import { ensureDevicePairing } from "../../../components/DevicePairing/pairingPrompt"

function TestFlightDownloadAccountPicker({ accounts, icon, label, onSelect }: {
  accounts: string[]
  icon: VirtualNode
  label: string
  onSelect: (owner: string) => Promise<void>
}) {
  const [presented, setPresented] = useState(false)
  return (
    <Button action={() => { if (ensureDevicePairing()) setPresented(true) }} buttonStyle="borderless" accessibilityLabel={label}
      accessibilityHint={tr("选择下载账号")} popover={downloadAccountPopover(accounts, presented, setPresented, onSelect)}>
      {icon}
    </Button>
  )
}

type InstallButtonProps = {
  account: string
  installedAccount?: string | null
  app: TestFlightApp
  build?: TestFlightBuild
  labels: ReturnType<typeof testFlightInstallLabels>
  updateTitle?: string
  preferStream?: boolean
}

export const testFlightInstallLabels = (target: string, build?: TestFlightBuild, update = false) => ({
  action: update ? tr("更新 {0}", target)
    : build?.available === false && !build.deviceIncompatible ? tr("查找 IPA {0}", target) : tr("下载操作 {0}", target),
  unsupported: tr("{0} 不支持 IPA 下载", target),
  cancel: tr("取消 {0} 的下载准备", target),
  systemPaused: tr("请在主屏幕继续"),
})

type InstallTargetProps = InstallButtonProps & { taskKey: string; environment: TestFlightEnvironment; stream: boolean }

type CatalogAccounts = { downloadAccounts?: string[]; iphoneDownloadAccounts?: string[] }

const actionTargetFrame = { minWidth: 44, minHeight: 44 }

export default function TestFlightInstallButton(props: InstallButtonProps & CatalogAccounts) {
  if (supportsTestFlightIPADownload(props.app)) return <TestFlightInstallTarget {...props} />
  return (
    <Button action={() => {}} disabled buttonStyle="borderless" opacity={0.45}
      accessibilityLabel={props.labels.unsupported}>
      <ZStack frame={actionTargetFrame}>
        <ZStack {...downloadIconLayout}>
          <Image systemName="icloud.and.arrow.down" foregroundStyle="secondaryLabel" />
        </ZStack>
      </ZStack>
    </Button>
  )
}

function TestFlightInstallTarget({ downloadAccounts, iphoneDownloadAccounts, ...props }: InstallButtonProps & CatalogAccounts) {
  const { app, build } = props
  const selectedEnvironment = useTestFlightDownloadEnvironment()
  const selectedKey = downloadTaskKey(testFlightDownloadIdentity(app.id, selectedEnvironment, build))
  const defaultKey = downloadTaskKey(testFlightDownloadIdentity(app.id, "default", build))
  const selectTask = useCallback((state: DownloadTasksState) => {
    const selected = state[selectedKey]
    if ((!props.updateTitle || !props.preferStream) && activeTestFlightDownloadOwner(selected)) return selected
    const task = state[defaultKey]
    return (task?.down?.installMode === "stream" || (!props.updateTitle && props.preferStream)) &&
      activeTestFlightDownloadOwner(task) ? task : undefined
  }, [selectedKey, defaultKey, props.preferStream, props.updateTitle])
  const task = useAppsHook.useSelector(selectTask)
  const taskOwner = activeTestFlightDownloadOwner(task)
  const stream = taskOwner ? task?.down?.installMode === "stream" : !!props.preferStream
  const environment = stream || task?.down?.tfEnvironment?.length === 1 && task.down.tfEnvironment[0] === "default"
    ? "default" : selectedEnvironment
  const taskKey = environment === "default" ? defaultKey : selectedKey
  return <TestFlightInstallControl {...props} taskKey={taskKey} environment={environment} stream={stream}
    taskOwner={taskOwner} taskStatus={taskOwner ? task?.status : undefined}
    downloadAccounts={environment === "iphone" ? iphoneDownloadAccounts ?? downloadAccounts : downloadAccounts} />
}

function TestFlightInstallControl({
  account,
  installedAccount,
  app,
  build,
  labels,
  updateTitle,
  taskKey,
  environment,
  stream,
  taskOwner,
  taskStatus,
  downloadAccounts,
}: InstallTargetProps & { taskOwner?: string; taskStatus?: DownloadStatus; downloadAccounts?: string[] }) {
  const [preparing, setPreparing] = useState(() => new Set<string>())
  const preparation = useRef(new Map<string, AbortController>())
  const streamKey = downloadTaskKey(testFlightDownloadIdentity(app.id, "default", build))
  const selectStreamPreparation = useCallback((pending: Map<string, boolean>) => pending.get(streamKey) === true, [streamKey])
  const streamPreparing = useTestFlightStreamPreparation(selectStreamPreparation)
  const loading = preparing.has(taskKey) || streamPreparing
  const canCancelPreparation = preparation.current.has(taskKey)
  const preferredAccount = downloadAccounts && matchingTestFlightDownloadAccount(downloadAccounts, installedAccount ?? undefined)
  const directAccount = taskOwner ?? (downloadAccounts ? preferredAccount ?? downloadAccounts[0] : account)
  const supported = !!build && (!!taskOwner || !build.deviceIncompatible || canRequestTestFlightBuild(build, environment))
  const streamStatus = stream ? taskStatus : undefined
  const streamBusy = streamStatus === "queued" || streamStatus === "installing" || streamStatus === "systemPaused"
  const streamAction = streamStatus === "downloading" ? tr("暂停") : streamStatus === "paused" ? tr("继续")
    : streamStatus === "fetching" ? tr("取消") : streamStatus === "queued" ? tr("排队中")
    : streamStatus === "installing" ? tr("正在安装") : streamStatus === "systemPaused" ? labels.systemPaused
    : streamStatus === "interrupted" || streamStatus === "failed" || streamStatus === "cancelled" ? tr("重试")
    : undefined

  const install = async (owner?: string, cancelPreparation = true) => {
    if (streamBusy) return
    if (!stream && !taskOwner && getTestFlightDownloadEnvironment() !== environment) return
    const pending = preparation.current.get(taskKey)
    if (pending) {
      if (cancelPreparation) pending.abort(new Error(tr("已取消 TestFlight 下载准备")))
      return
    }
    if (!owner || !build || !supported || streamPreparing) return
    if (taskStatus !== "fetching" && taskStatus !== "downloading" && !ensureDevicePairing()) return
    const controller = new AbortController()
    preparation.current.set(taskKey, controller)
    const callbacks = {
      signal: controller.signal,
      onStart: () => setPreparing(previous => new Set(previous).add(taskKey)),
    }
    try {
      if (stream) {
        await enqueueTestFlightStream(owner, app, build, { signal: controller.signal, controlExisting: true })
        return
      }
      await downloadTestFlightPackage(owner, app, build, environment, callbacks)
    } catch (error) {
      if (controller.signal.aborted) return
      await showAlert({
        title: tr("无法准备安装"),
        message: displayError(error, "下载或授权失败，请重试"),
      })
    } finally {
      preparation.current.delete(taskKey)
      setPreparing(previous => {
        if (!previous.has(taskKey)) return previous
        const next = new Set(previous)
        next.delete(taskKey)
        return next
      })
    }
  }

  const actionLabel = updateTitle ? labels.action : stream ? tr("直接安装") : labels.action
  const icon = (
    <ZStack frame={actionTargetFrame} contentShape="rect">
      <DownloadIcon id={taskKey} account={taskOwner ?? directAccount ?? account} preparing={loading}
        idleLabel={updateTitle} />
    </ZStack>
  )
  if (build && supported && !loading && !taskOwner && !preferredAccount && downloadAccounts && downloadAccounts.length > 1) {
    return (
      <TestFlightDownloadAccountPicker accounts={downloadAccounts} icon={icon} label={actionLabel}
        onSelect={owner => install(owner, false)} />
    )
  }

  return (
    <Button
      action={() => install(directAccount)}
      disabled={!supported || (!directAccount && !loading) || (streamPreparing && !canCancelPreparation) || (stream && streamBusy)}
      opacity={supported && (directAccount || loading) ? 1 : 0.45}
      buttonStyle="borderless"
      accessibilityLabel={build?.deviceIncompatible && !supported
        ? labels.unsupported : loading ? canCancelPreparation ? labels.cancel : tr("正在准备下载")
          : (stream && streamAction) || actionLabel}
    >
      {icon}
    </Button>
  )
}
