import { GeometryReader, ZStack, useState, useEffect } from "scripting"
import type { Rect, VirtualNode } from "scripting"
import type { AccountClient } from "../../accounts/types"
import { createSurgeAccountClient } from "../../accounts/surge"
import { createLoginVerification } from "../../accounts/login/verificationState"
import { useAccounts } from "./useAccounts"
import { useStableAction } from "../../hooks/useStableAction"
import { cardExpansionFeedback } from "../../feedback"
import { ModalBackground } from "./presentation/ModalBackdrop"
import { createModalPresentation, type ModalPresentation } from "./presentation/modalPresentation"
import { pageLayout } from "../../layouts/pageLayout"
import type { WorkspaceNavigation } from "../../app/navigation/workspaceRoute"
import type { CardOrigin } from "./presentation/CardSource"
import type { AddTriggerKind } from "./presentation/AccountAddTrigger"
import { AccountsList } from "./AccountCollection/AccountsList"
import { createAccountSelection, type AccountSelection } from "./selection/controller"
import { AccountBatchOverlay } from "./selection/AccountBatchOverlay"
import { accountSpace, modalViewportOffset, modalViewportSize } from "./presentation/geometry"
import { createLoginReset } from "./LoginReset/loginResetController"
import { LoginResetOverlay } from "./LoginReset/LoginResetOverlay"
import { LoginResetDismissLayer } from "./LoginReset/LoginResetDismissLayer"
import { createCardPresentations } from "./presentation/cardPresentations"
import { AccountPresentationHost } from "./presentation/AccountPresentationHost"

import { iPhoneAccountsLayout } from "./layouts/iPhoneLayout"
import { iPadAccountsLayout, iPadAccountEditDock } from "./layouts/iPadLayout"

type Props = { navigation: WorkspaceNavigation; accountSelection?: AccountSelection; client?: AccountClient; modal?: ModalPresentation }
export const AccountsPage = ({ navigation, accountSelection, client: supplied, modal: suppliedModal }: Props): VirtualNode => {
  const [localModal] = useState(createModalPresentation)
  const modal = suppliedModal ?? localModal
  const [verification] = useState(createLoginVerification)
  const [client] = useState(() => supplied ?? createSurgeAccountClient(verification))
  useEffect(() => verification.cancel, [verification])
  const model = useAccounts(client)
  const [localSelection] = useState(createAccountSelection)
  const multi = accountSelection ?? localSelection
  useEffect(() => multi.bind(model), [multi, model])
  const [loginReset] = useState(() => createLoginReset(model, multi, undefined, modal.menu.write))
  useEffect(() => loginReset.dispose, [loginReset])
  const [cards] = useState(createCardPresentations)
  useEffect(() => cards.dispose, [cards])
  const open = (id: string, origin: CardOrigin): void => cards.request({ kind: "detail", id, origin }, () => {
    if (multi.mode.read().editing) return false
    cardExpansionFeedback(); model.dismissError(id); return true
  })
  const add = (trigger: AddTriggerKind, origin: CardOrigin): void => cards.request({ kind: "add", trigger, origin }, () => {
    if (multi.mode.read().editing) return false
    cardExpansionFeedback(); model.dismissError(); return true
  })
  const dismissModal = useStableAction((): void => {
    if (loginReset.presentation.read()) loginReset.dismiss(); else if (multi.confirmation.read()) multi.dismiss(); else cards.dismiss()
  })
  useEffect(() => modal.bindDismiss(dismissModal), [modal, dismissModal])
  return <GeometryReader coordinateSpaces={["global"]}>{geometry => {
    const viewport = geometry.size, layout = pageLayout(viewport.width)
    const contentTop = geometry.frame("global").y, safeArea = geometry.safeAreaInsets
    const modalViewport = modalViewportSize(viewport, safeArea, contentTop)
    const modalOffset = modalViewportOffset(safeArea, contentTop)
    const modalSource = (source: Rect): Rect => ({ ...source, x: source.x + safeArea.leading, y: source.y + contentTop })
    const list = <AccountsList model={model} selection={multi} loginReset={loginReset} navigation={navigation} width={layout.wide ? viewport.width - layout.leftWidth - 1 : viewport.width} wide={layout.wide}
      presentations={cards} open={open} add={add} />
    // 全屏前景不参与正文尺寸提案，避免安全区扩展把侧栏撑高。
    return <ZStack alignment="topLeading" coordinateSpace={accountSpace}
      overlay={{ alignment: "topLeading", content: <ZStack alignment="topLeading">
        <LoginResetDismissLayer controller={loginReset} viewport={modalViewport} topOffset={modalOffset.y} leftOffset={modalOffset.x} transform={modalSource} />
        <AccountPresentationHost modal={modal} controller={cards} model={model} verification={verification} wide={layout.wide}
          viewport={modalViewport} topOffset={modalOffset.y} leftOffset={modalOffset.x} sourceX={safeArea.leading} sourceY={contentTop} expandedChanged={modal.change} />
        <LoginResetOverlay controller={loginReset} viewport={modalViewport} topOffset={modalOffset.y} leftOffset={modalOffset.x} transform={modalSource} expandedChanged={modal.change} />
        {/* 全屏蒙层会撑大 overlay；编辑栏独立限定在正文视口，避免底部被推到屏幕外。 */}
        {layout.wide ? iPadAccountEditDock({ width: viewport.width, height: viewport.height, leftWidth: layout.leftWidth, modal, selection: multi }) : null}
        <AccountBatchOverlay selection={multi} viewport={modalViewport} topOffset={modalOffset.y} leftOffset={modalOffset.x} coordinateOrigin={{ x: geometry.frame("global").x + modalOffset.x, y: contentTop + modalOffset.y }} expandedChanged={modal.change} />
      </ZStack> }} frame={{ width: viewport.width, height: viewport.height, alignment: "topLeading" }}>
      <ModalBackground modal={modal}>{layout.wide
        ? iPadAccountsLayout({ content: list, leftWidth: layout.leftWidth, inset: layout.inset, navigation })
        : iPhoneAccountsLayout(list)}</ModalBackground>
    </ZStack>
  }}</GeometryReader>
}
