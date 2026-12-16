import { Rectangle, VStack } from "scripting"
import type { VirtualNode } from "scripting"
import { PageToolbar } from "./PageToolbar"
import { WorkspaceDock } from "../dock/WorkspaceDock"
import type { AccountSelection } from "../../pages/accounts/selection/controller"
import type { WorkspaceNavigation } from "../navigation/workspaceRoute"
import { useModalVisible, type ModalPresentation } from "../../pages/accounts/presentation/modalPresentation"
import { modalBackgroundBlur } from "../../motion"
import { useBusState } from "../../hooks/useBusState"

type HeaderProps = Parameters<typeof PageToolbar>[0] & { modal: ModalPresentation }
export const WorkspaceHeader = ({ modal, ...props }: HeaderProps): VirtualNode =>
  <PageToolbar {...props} obscured={useModalVisible(modal)} />

// 原生 toolbar 只保留透明触摸转发面，不能重复绘制全屏材质形成局部色块。
// 命中直接跟随卡片展示值，不依赖浮层卸载或延迟解锁。
export const WorkspaceBottomBar = ({ modal, selection, navigation, width }: { modal: ModalPresentation; selection: AccountSelection; navigation: WorkspaceNavigation; width: number }): VirtualNode => {
  const visible = useModalVisible(modal)
  const menu = useBusState(modal.menu, direct)
  return <VStack spacing={0} blur={{ radius: visible ? modalBackgroundBlur : 0, opaque: false }}
    overlay={<Rectangle fill="clear" contentShape="rect" allowsHitTesting={visible || !!menu} accessibilityHidden={!visible && !menu}
      accessibilityLabel={visible ? "关闭账号详情" : "收起账号选项"} onTapGesture={visible ? modal.dismiss : menu?.dismiss} />}>
    <WorkspaceDock selection={selection} navigation={navigation} width={width} accessibilityHidden={visible} />
  </VStack>
}
const direct = (change: () => void): void => change()
