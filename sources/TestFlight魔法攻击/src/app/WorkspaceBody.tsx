import { ZStack, VStack } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountClient } from "../accounts/types"
import type { AccountSelection } from "../pages/accounts/selection/controller"
import type { ModalPresentation } from "../pages/accounts/presentation/modalPresentation"
import { AccountsPage } from "../pages/accounts/AccountsPage"
import { workspacePageFadeAnimation, workspacePagePose } from "../motion"
import { useWorkspaceSection } from "./navigation/workspaceRoute"
import type { WorkspaceNavigation } from "./navigation/workspaceRoute"

// 两页常驻：手机柔焦交接，宽屏由各分区原位换内容，不重建业务页面。
export const WorkspaceBody = ({ width, navigation, accountClient, accountSelection, relay, modal }: { width: number; navigation: WorkspaceNavigation; accountClient?: AccountClient; accountSelection?: AccountSelection; relay: VirtualNode; modal?: ModalPresentation }): VirtualNode => {
  return <ZStack alignment="topLeading" frame={{ minWidth: 0, maxWidth: Infinity, maxHeight: Infinity }}>
    <RoutedPageHost width={width} navigation={navigation} section="relay">{relay}</RoutedPageHost>
    <RoutedPageHost width={width} navigation={navigation} section="accounts"><AccountsPage accountSelection={accountSelection} navigation={navigation} client={accountClient} modal={modal} /></RoutedPageHost>
  </ZStack>
}
type HostProps = { width: number; navigation: WorkspaceNavigation; section: "relay" | "accounts"; children: VirtualNode }
const RoutedPageHost = (props: HostProps): VirtualNode => pagePose(props, useWorkspaceSection(props.navigation))
// 只有这一层消费切页状态；children 的业务组件和本地 hook 保持原位。
const pagePose = ({ width, section, children }: HostProps, current: "relay" | "accounts"): VirtualNode => {
 const active = current === section, wide = width >= 760
 return <VStack spacing={0} frame={{ minWidth: 0, maxWidth: Infinity, maxHeight: Infinity }}
   {...workspacePagePose(active, width)} allowsHitTesting={active} accessibilityHidden={!active}>
   <VStack spacing={0} frame={{ minWidth: 0, maxWidth: Infinity, maxHeight: Infinity }} opacity={wide || active ? 1 : 0}
     animation={wide ? undefined : { animation: workspacePageFadeAnimation(active), value: active }}>{children}</VStack>
 </VStack>
}
