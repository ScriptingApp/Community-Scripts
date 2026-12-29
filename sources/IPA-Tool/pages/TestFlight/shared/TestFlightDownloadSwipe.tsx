import { modifiers, type CommonViewProps, type VirtualNode } from "scripting"
import { getAppState, type DownloadTaskState } from "../../../hooks/useAppsState"
import { installTestFlightBuild, removeTestFlightDownload, testFlightDownloadIdentity,
  type TestFlightApp, type TestFlightBuild } from "../../../services/api/testFlight"
import { downloadTaskKey } from "../../../utils/downloadPaths"
import { tr } from "../../../localization"
import { displayError, showAlert } from "../../../localization/feedback"
import { getTestFlightDownloadEnvironment } from "../../../hooks/useTestFlightPreferences"
import { switchTab, Tab } from "../../../hooks/useTabs"
import { downloadFocus } from "../../Download/store/focus"
import { ensureDevicePairing } from "../../../components/DevicePairing/pairingPrompt"
import { stackSwipeActionButton } from "../../../components/SwipeActionStyle"

const swipeActionInset = 14

export const activeTestFlightDownloadOwner = (state?: Partial<DownloadTaskState>) =>
  state?.down?.tf && state.status !== "completed" && state.status !== "deleted" ? state.down.accountEmail : undefined

export const matchingTestFlightDownloadAccount = (accounts: string[], owner?: string) =>
  owner && accounts.find(account => account.trim().toLowerCase() === owner.trim().toLowerCase())

export const downloadTestFlightPackage = async (owner: string, app: TestFlightApp, build: TestFlightBuild,
  environment = getTestFlightDownloadEnvironment(), preparation?: Parameters<typeof installTestFlightBuild>[4]) => {
  const existingIPA = await installTestFlightBuild(owner, app, build, environment, preparation)
  if (!existingIPA || preparation?.signal?.aborted) return
  downloadFocus.dispatchState(existingIPA)
  switchTab(Tab.Download)
}

export const downloadTestFlightPackageFromSwipe = async (owner: string, app: TestFlightApp, build: TestFlightBuild,
  environment?: ReturnType<typeof getTestFlightDownloadEnvironment>) => {
  if (!ensureDevicePairing()) return
  try {
    await downloadTestFlightPackage(owner, app, build, environment)
  } catch (error) {
    await showAlert({ title: tr("无法准备安装"), message: displayError(error, "下载或授权失败，请重试") })
  }
}

const showMissingDownload = () => showAlert({
  title: tr("没有可删除的下载任务"), message: tr("只删除此账号、环境和构建对应的未完成任务。"),
})

export const testFlightDownloadRemoval = (account: string, appId: string, build?: TestFlightBuild, useTaskOwner = false) =>
  async () => {
    const environment = getTestFlightDownloadEnvironment()
    const owner = useTaskOwner ? activeTestFlightDownloadOwner(
      getAppState(downloadTaskKey(testFlightDownloadIdentity(appId, environment, build)))) : account
    if (owner && await removeTestFlightDownload({ account: owner, appId, environment, build })) return
    await showMissingDownload()
  }

export const testFlightDownloadSwipeModifiers = (account: string, appId: string, build?: TestFlightBuild, useTaskOwner = false,
  extra?: VirtualNode, popover?: CommonViewProps["popover"]) => {
  const row = modifiers()
    .padding({ vertical: swipeActionInset })
    .trailingSwipeActions({
      allowsFullSwipe: false,
      actions: [
        stackSwipeActionButton({
          systemName: "trash", tint: "systemRed", accessibilityLabel: tr("删除下载任务"),
          action: testFlightDownloadRemoval(account, appId, build, useTaskOwner),
        }),
        ...(extra ? [extra] : []),
      ],
    })
    .padding({ vertical: -swipeActionInset })
  return popover ? row.popover(popover) : row
}
