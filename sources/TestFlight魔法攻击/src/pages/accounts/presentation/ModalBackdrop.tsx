import { Rectangle, ZStack } from "scripting"
import type { Rect, VirtualNode } from "scripting"
import { useTheme } from "../../../theme"
import { modalBackgroundBlur } from "../../../motion"
import { useModalVisible, type ModalPresentation } from "./modalPresentation"

// 单一常驻色罩跟随展开状态；透明时停止命中，不等卡片卸载。
export const ModalBackdrop = ({ dismiss, label, width, visible = true }: { dismiss?: () => void; label?: string; width?: number; visible?: boolean }): VirtualNode => {
  const theme = useTheme()
  return <ZStack frame={{ width, maxWidth: width === undefined ? Infinity : undefined, maxHeight: Infinity }} ignoresSafeArea
    opacity={visible ? 0.6 : 0}
    onTapGesture={dismiss} accessibilityLabel={label} accessibilityHidden={!dismiss || !visible}>
    <Rectangle fill={theme.modalMaterial} ignoresSafeArea />
    <Rectangle fill={theme.scrim} ignoresSafeArea />
  </ZStack>
}
export const ResidentBackdrop = ({ modal, frame }: { modal: ModalPresentation; frame: Rect }): VirtualNode =>
  <ModalBackdrop dismiss={modal.dismiss} label="关闭账号详情" visible={useModalVisible(modal)}
    frame={{ width: frame.width, height: frame.height }} offset={{ x: frame.x, y: frame.y }} ignoresSafeArea zIndex={80} />

// children 身份不变；只更新本层原生装饰，不传播给账号列表和侧栏。
export const ModalBackground = ({ modal, children }: { modal: ModalPresentation; children: VirtualNode }): VirtualNode => {
  const visible = useModalVisible(modal)
  return <ZStack frame={{ maxWidth: Infinity, maxHeight: Infinity }} blur={{ radius: visible ? modalBackgroundBlur : 0, opaque: false }} accessibilityHidden={visible}>
    {children}
  </ZStack>
}
