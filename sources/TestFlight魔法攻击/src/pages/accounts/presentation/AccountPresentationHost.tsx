import { ZStack, useMemo, useRef } from "scripting"
import type { Rect, Size, VirtualNode } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import type { LoginVerification } from "../../../accounts/login/verificationState"
import { useBusState } from "../../../hooks/useBusState"
import { selectStateSource } from "../../../shared/EventBus"
import { AccountDetailExpansion } from "./AccountDetailExpansion"
import { AddAccountExpansion } from "./AddAccountExpansion"
import { ResidentBackdrop } from "./ModalBackdrop"
import type { ModalPresentation } from "./modalPresentation"
import type { CardPresentation, CardPresentations } from "./cardPresentations"

const commit = (change: () => void): void => change()
type Geometry = { viewport: Size; topOffset: number; leftOffset: number; wide: boolean; sourceX: number; sourceY: number }
type Props = Geometry & { modal: ModalPresentation; controller: CardPresentations; model: AccountsModel; verification: LoginVerification; expandedChanged: (value: boolean) => void }
// 蒙层与移动纸面共用层级，退休纸面退到蒙层下方；新增／移除一层仅执行宿主。每层 JSX 保持身份，旧层结束不重建新层及其 App 列表。
export const AccountPresentationHost = (props: Props): VirtualNode => {
  const items = useBusState(props.controller.layers, commit)
  const geometry = useMemo(() => ({ viewport: props.viewport, topOffset: props.topOffset, leftOffset: props.leftOffset,
    wide: props.wide, sourceX: props.sourceX, sourceY: props.sourceY }),
  [props.viewport.width, props.viewport.height, props.topOffset, props.leftOffset, props.wide, props.sourceX, props.sourceY])
  const cache = useRef(new Map<number, { geometry: Geometry; node: VirtualNode }>())
  for (const token of cache.current.keys()) if (!items.some(item => item.token === token)) cache.current.delete(token)
  return <ZStack alignment="topLeading" zIndex={100}>
    <ResidentBackdrop modal={props.modal} frame={{ x: props.leftOffset, y: props.topOffset, width: props.viewport.width, height: props.viewport.height }} />
    {items.map(item => {
      let cached = cache.current.get(item.token)
      if (!cached || cached.geometry !== geometry) {
        cached = { geometry, node: <PresentationLayer key={item.token} {...props} {...geometry} item={item} /> }
        cache.current.set(item.token, cached)
      }
      return cached.node
    })}</ZStack>
}
const PresentationLayer = ({ controller, item, model, verification, expandedChanged, modal: _modal, ...geometry }: Props & { item: CardPresentation }): VirtualNode => {
  const activeSource = useMemo(() => selectStateSource(controller.active, token => token === item.token), [controller, item.token])
  const active = useBusState(activeSource, commit)
  // 活跃状态只改变外框命中与蒙层前后关系，不重建正在动画的业务纸面。
  const content = useMemo(() => {
    const transform = (frame: Rect): Rect => ({ ...frame, x: frame.x + geometry.sourceX, y: frame.y + geometry.sourceY })
    const expansion = { source: transform(item.origin.frame), getSource: () => transform(item.origin.current()),
      viewport: geometry.viewport, topOffset: geometry.topOffset, leftOffset: geometry.leftOffset,
      onClosed: (): void => controller.finished(item.token, () => { expandedChanged(false); model.dismissError() }),
      onExpandedChange: (value: boolean): void => controller.changed(item.token, value, expandedChanged),
      bindClose: (action: () => void): void => controller.bindClose(item.token, action) }
    return item.kind === "detail" ? <AccountDetailExpansion key={item.token} {...expansion} id={item.id} model={model} wide={geometry.wide} />
      : <AddAccountExpansion key={item.token} {...expansion} kind={item.trigger} model={model} verification={verification} wide={geometry.wide}
          arrival={{ controller, token: item.token, transform }} />
  }, [controller, item, model, verification, expandedChanged, geometry.viewport.width, geometry.viewport.height, geometry.topOffset, geometry.leftOffset, geometry.wide, geometry.sourceX, geometry.sourceY])
  return <ZStack key={item.token} alignment="topLeading" transition={Transition.identity()} allowsHitTesting={active} accessibilityHidden={!active} zIndex={active ? 100 : 70}>{content}</ZStack>
}
