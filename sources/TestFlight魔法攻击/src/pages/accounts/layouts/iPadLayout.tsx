import { HStack, ZStack, VStack, Spacer } from "scripting"
import type { VirtualNode } from "scripting"
import type { AccountSelection } from "../selection/controller"
import type { WorkspaceNavigation } from "../../../app/navigation/workspaceRoute"
import { WorkspaceDock } from "../../../app/dock/WorkspaceDock"
import { PaperRule } from "../../../PaperElements"
import { AccountsSidebar } from "./iPadSidebar"
import { ModalBackground } from "../presentation/ModalBackdrop"
import type { ModalPresentation } from "../presentation/modalPresentation"

// 与手机工厂返回同种原生容器，列表仍位于相同子节点；宽屏仅增加左侧内容。
export const iPadAccountsLayout = ({ content, leftWidth, inset, navigation }: {
  content: VirtualNode; leftWidth: number; inset: number; navigation: WorkspaceNavigation
}): VirtualNode => <HStack alignment="top" spacing={0} frame={{ maxWidth: Infinity, maxHeight: Infinity }}>
  <AccountsSidebar width={leftWidth} inset={inset} navigation={navigation} />
  <PaperRule crease vertical />
  {content}
</HStack>

// 编辑栏使用账号正文视口，不能使用全屏蒙层尺寸，否则会被推到屏幕下方。
export const iPadAccountEditDock = ({ width, height, leftWidth, modal, selection }: {
  width: number; height: number; leftWidth: number; modal: ModalPresentation; selection: AccountSelection
}): VirtualNode => <ZStack frame={{ width, height, alignment: "topLeading" }}>
  <ModalBackground modal={modal}><VStack spacing={0} frame={{ width, height }}>
    <Spacer /><HStack spacing={0}><Spacer frame={{ width: leftWidth }} /><Spacer />
      <WorkspaceDock selection={selection} width={Math.min(380, width - leftWidth - 48)} selectionOnly />
      <Spacer /></HStack><Spacer frame={{ height: 20 }} />
  </VStack></ModalBackground>
</ZStack>
