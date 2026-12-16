import { Button, GlassEffectContainer, NamespaceReader, GeometryReader, HStack, Image, Rectangle, RoundedRectangle, Text, ZStack, useEffect, useRef, useState } from "scripting"
import type { Rect, VirtualNode } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import type { AccountSelection } from "../selection/controller"
import type { LoginResetController } from "./loginResetController"
import { useBusState } from "../../../hooks/useBusState"
import { selectStateSource } from "../../../shared/EventBus"
import { useStableAction } from "../../../hooks/useStableAction"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { useTheme } from "../../../theme"
import { accountSpace } from "../presentation/geometry"
import { cardExpansionFeedback } from "../../../feedback"

export const resetMenuWidth = 108
const resetMenuAnimation = (): Animation => Animation.spring({ duration: 0.43, bounce: 0.02 })
const direct = (change: () => void): void => change()

// 收回与原位使用同一材质、同一几何，交接时不更换点的样式。
export const LoginResetDots = (): VirtualNode => <ResetGlass expanded={false} />
export const LoginResetLabel = (): VirtualNode => {
  const theme = useTheme()
  return <HStack spacing={6} frame={{ width: resetMenuWidth, height: 44 }} foregroundStyle={theme.textAccent}>
    <Image systemName="arrow.counterclockwise" font={13} accessibilityHidden />
    <Text font={{ name: "PingFangSC-Regular", size: 12 }}>重置登录</Text>
  </HStack>
}

// 一个原生事务同时聚合、长大和拉伸；业务页不订阅这段局部形变。
export const LoginReset = ({ model, selection, controller }: { model: AccountsModel; selection: AccountSelection; controller: LoginResetController }): VirtualNode => {
  const [expanded, setExpanded] = useState(false)
  const [addingSource] = useState(() => selectStateSource(model.form, state => state.adding))
  const adding = useBusState(addingSource, direct), busy = useBusState(selection.busy, direct), away = useBusState(controller.presentation, direct)
  const editing = useBusState(selection.editing)
  const anchor = useRef<Rect | null>(null)
  const alive = useRef(true), task = useRef<ReturnType<typeof setTimeout> | undefined>()
  const generation = useRef(0)
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; clearTimeout(task.current); controller.dismissMenu() }
  }, [])
  useEffect(() => { if (away) { generation.current++; setExpanded(false) } }, [away])
  useEffect(() => { if (editing || busy || adding) controller.dismissMenu() }, [editing, busy, adding])
  const collapseMenu = useStableAction((): void => {
    clearTimeout(task.current)
    const ticket = ++generation.current
    if (!alive.current) return
    task.current = scheduleUI(() => {
      if (alive.current && ticket === generation.current) void withAnimation(resetMenuAnimation(), () => {
        if (alive.current && ticket === generation.current) setExpanded(false)
      })
    })
  })
  const activate = useStableAction((): void => {
    if (away || selection.editing.read() || selection.busy.read() || model.form.read().adding) return
    if (controller.menu.read()) {
      const frame = anchor.current
      if (!frame) return
      cardExpansionFeedback()
      controller.request({ frame: { ...frame, x: frame.x - (resetMenuWidth - 44), width: resetMenuWidth }, current: () => anchor.current ?? frame })
    } else {
      cardExpansionFeedback()
      const ticket = ++generation.current
      task.current = scheduleUI(() => {
        const frame = anchor.current
        if (!alive.current || ticket !== generation.current) return
        if (!frame || selection.editing.read() || selection.busy.read() || model.form.read().adding) { return }
        controller.showMenu({ frame: { ...frame, x: frame.x - (resetMenuWidth - 44), width: resetMenuWidth }, current: () => {
          const next = anchor.current ?? frame
          return { ...next, x: next.x - (resetMenuWidth - 44), width: resetMenuWidth }
        } }, collapseMenu)
        void withAnimation(resetMenuAnimation(), "removed", () => {
          if (alive.current && ticket === generation.current) setExpanded(true)
        })
      })
    }
  })
  return <ZStack alignment="trailing" frame={{ width: 44, height: 44, alignment: "trailing" }} opacity={away ? 0 : editing ? 0.35 : 1} allowsHitTesting={!away} accessibilityHidden={!!away}
    background={<GeometryReader coordinateSpaces={[{ named: accountSpace }]} allowsHitTesting={false}>{g => {
      anchor.current = g.frame({ named: accountSpace })
      return <Rectangle fill="clear" allowsHitTesting={false} />
    }}</GeometryReader>}>
    <Button buttonStyle="plain" disabled={editing || busy || adding} action={activate}
      accessibilityLabel={expanded ? "重置登录" : "账号选项"}>
      <ZStack alignment="trailing" frame={{ width: expanded ? resetMenuWidth : 44, height: 44, alignment: "trailing" }} contentShape="capsule">
        <ResetGlass expanded={expanded} />
        <ZStack frame={{ width: expanded ? resetMenuWidth : 44, height: 44, alignment: "trailing" }} clipped opacity={expanded ? 1 : 0} allowsHitTesting={false}
          animation={{ animation: Animation.easeOut(0.18).delay(expanded ? 0.1 : 0), value: expanded }}>
          <LoginResetLabel />
        </ZStack>
      </ZStack>
    </Button>
  </ZStack>
}
const ResetGlass = ({ expanded }: { expanded: boolean }): VirtualNode => {
  const theme = useTheme()
  return <ZStack alignment="trailing" frame={{ width: expanded ? resetMenuWidth : 44, height: 44 }} allowsHitTesting={false} accessibilityHidden>
    <NamespaceReader>{namespace => <GlassEffectContainer spacing={6}>
      <RoundedRectangle cornerRadius={22} fill="clear"
        frame={{ width: expanded ? resetMenuWidth : 4, height: expanded ? 44 : 4 }}
        glassEffect={{ glass: UIGlass.regular().interactive(false).tint(theme.navigationSurface), shape: "capsule" }}
        glassEffectID={{ id: "reset", namespace }} glassEffectTransition="matchedGeometry"
        opacity={expanded ? 1 : 0} offset={{ x: expanded ? 0 : -12, y: 0 }} />
    </GlassEffectContainer>}</NamespaceReader>
    {/* 墨点独立于材质，避免4pt玻璃把颜色稀释成灰色。 */}
    <Image systemName="ellipsis" font={18} foregroundStyle={theme.textAccent} frame={{ width: 44, height: 44 }}
      opacity={expanded ? 0 : 1} scaleEffect={{ x: expanded ? 0.5 : 1, y: expanded ? 0.5 : 1, anchor: "trailing" }} zIndex={1} />
  </ZStack>
}
