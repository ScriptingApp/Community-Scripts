import { ScrollView, ZStack } from "scripting"
import type { Rect, Size, VirtualNode } from "scripting"
import { useBusState } from "../../../hooks/useBusState"
import { useTheme } from "../../../theme"
import { AccountExpansion } from "../presentation/AccountExpansion"
import { AccountConfirmation } from "../AccountConfirmation/AccountConfirmation"
import { LoginResetDots, LoginResetLabel, resetMenuWidth } from "./LoginReset"
import { deleteAccountFrame } from "../presentation/geometry"
import { useMeasuredCardHeight } from "../presentation/useMeasuredCardHeight"
import type { LoginResetController } from "./loginResetController"

const direct = (change: () => void): void => change()
export const LoginResetOverlay = ({ controller, viewport, topOffset, leftOffset, transform, expandedChanged }: {
  controller: LoginResetController; viewport: Size; topOffset: number; leftOffset: number; transform: (rect: Rect) => Rect; expandedChanged: (visible: boolean) => void
}): VirtualNode | null => {
  const origin = useBusState(controller.presentation, direct)
  if (!origin) return null
  return <ResetExpansion controller={controller} viewport={viewport} topOffset={topOffset} leftOffset={leftOffset} transform={transform} expandedChanged={expandedChanged} />
}
const ResetExpansion = ({ controller, viewport, topOffset, leftOffset, transform, expandedChanged }: Parameters<typeof LoginResetOverlay>[0]): VirtualNode => {
  const origin = controller.presentation.read()!, state = useBusState(controller.operation), theme = useTheme()
  const [height, report] = useMeasuredCardHeight(270, 1), target = deleteAccountFrame(viewport, height)
  return <AccountExpansion reopenOnReturn={false} source={transform(origin.frame)} getSource={() => transform(origin.current())} target={target}
    viewport={viewport} topOffset={topOffset} leftOffset={leftOffset} sourceRadius={22}
    sourceSurface={{ fill: theme.navigationSurface, border: theme.navigationBorder, shadow: theme.navigationShadow, glass: true, flow: true, returnOpacity: 0 }}
    onExpandedChange={expandedChanged} onClosed={controller.closed} bindClose={controller.bindClose}
    summary={returning => <ResetSummary returning={returning} />}>
    <ScrollView clipped><AccountConfirmation title="重置登录？" width={target.width} onHeight={report}
      message="清空全部账号、会话和 App 缓存，以及本机登录凭据。下次登录将重新创建设备身份。"
      note="RSD 配对和中转配置保留。" error={state.error}
      cancel={{ title: "取消", disabled: state.busy, action: controller.dismiss }}
      confirm={{ title: state.busy ? "正在重置" : "重置登录", disabled: state.busy, action: () => { void controller.confirm() } }} />
    </ScrollView>
  </AccountExpansion>
}

// 三点只在最后一小段显现，避免确认纸面刚起飞就冒出小图标。
const ResetSummary = ({ returning }: { returning: boolean }): VirtualNode => <ZStack alignment="trailing" frame={{ width: returning ? 44 : resetMenuWidth, height: 44, alignment: "trailing" }}>
  <ZStack frame={{ width: returning ? 44 : resetMenuWidth, height: 44, alignment: "trailing" }} clipped opacity={returning ? 0 : 1}><LoginResetLabel /></ZStack>
  <ZStack opacity={returning ? 1 : 0} animation={{ animation: Animation.easeOut(0.12).delay(returning ? 0.29 : 0), value: returning }}><LoginResetDots /></ZStack>
</ZStack>
