import { Rectangle, ZStack } from "scripting"
import type { Rect, Size, VirtualNode } from "scripting"
import { useBusState } from "../../../hooks/useBusState"
import type { LoginResetController } from "./loginResetController"

const direct = (change: () => void): void => change()
// 四块透明命中面仅留下胶囊自身，点击外部先收回，不把操作传给下方控件。
export const LoginResetDismissLayer = ({ controller, viewport, transform, topOffset, leftOffset }: {
  controller: LoginResetController; viewport: Size; transform: (rect: Rect) => Rect; topOffset: number; leftOffset: number
}): VirtualNode | null => {
  const origin = useBusState(controller.menu, direct)
  if (!origin) return null
  const frame = transform(origin.current())
  const left = Math.max(0, Math.min(viewport.width, frame.x)), right = Math.max(left, Math.min(viewport.width, frame.x + frame.width))
  const top = Math.max(0, Math.min(viewport.height, frame.y)), bottom = Math.max(top, Math.min(viewport.height, frame.y + frame.height))
  const areas = [
    { x: 0, y: 0, width: viewport.width, height: top },
    { x: 0, y: bottom, width: viewport.width, height: viewport.height - bottom },
    { x: 0, y: top, width: left, height: bottom - top },
    { x: right, y: top, width: viewport.width - right, height: bottom - top },
  ]
  return <ZStack alignment="topLeading" frame={{ width: viewport.width, height: viewport.height, alignment: "topLeading" }}
    offset={{ x: leftOffset, y: topOffset }} ignoresSafeArea zIndex={90}>
    {areas.map((area, index) => <Rectangle key={index} fill="clear" contentShape="rect"
      frame={{ width: area.width, height: area.height }} offset={{ x: area.x, y: area.y }}
      accessibilityLabel="收起账号选项" onTapGesture={controller.dismissMenu} />)}
  </ZStack>
}
