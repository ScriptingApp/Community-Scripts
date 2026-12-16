import { VStack, ZStack, useEffect, useMemo, useRef, useState } from "scripting"
import type { Rect, Size, VirtualNode } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import type { LoginVerification } from "../../../accounts/login/verificationState"
import { AccountExpansion } from "./AccountExpansion"
import { AccountAddSummary, type AddTriggerKind } from "./AccountAddTrigger"
import { AddAccount } from "../LoginForm/AddAccount"
import { AccountSummary } from "../AccountCard/AccountSummary"
import { AccountPaperSurface } from "../AccountCard/AccountPaperSurface"
import { accountCardHeight, addAccountFrame } from "./geometry"
import { useMeasuredCardHeight } from "./useMeasuredCardHeight"
import { useStableAction } from "../../../hooks/useStableAction"
import { useBusState } from "../../../hooks/useBusState"
import { createStateSource } from "../../../shared/EventBus"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { accountCardAnimation, accountArrivalContentAnimation, accountArrivalMorphAnimation } from "../../../motion"
import { createAccountArrival } from "./accountArrival"
import { createLoginFocus } from "../LoginForm/loginFocus"
import type { CardPresentations } from "./cardPresentations"
import { AccountArrivalLight, type ArrivalLightFinish } from "./AccountArrivalLight"

type Arrival = { controller: CardPresentations; token: number; transform: (frame: Rect) => Rect }
type Props = { source: Rect; getSource: () => Rect; viewport: Size; topOffset: number; leftOffset: number; kind: AddTriggerKind; model: AccountsModel; verification: LoginVerification; wide: boolean; bindClose: (close: () => void) => void; onClosed: () => void; onExpandedChange: (expanded: boolean) => void; arrival?: Arrival }

type Pose = { id: string; frame: Rect; inserting: boolean }
export const AddAccountExpansion = ({ kind, model, verification, wide, arrival, ...props }: Props): VirtualNode => {
  const [height, updateHeight] = useMeasuredCardHeight(440)
  const loginTarget = addAccountFrame(props.viewport, height)
  const [pose, setPose] = useState<Pose | null>(null)
  const close = useRef<() => void>(() => {}), alive = useRef(true)
  const lightFinish = useRef<ArrivalLightFinish>()
  const [revealed] = useState(() => createStateSource(false))
  const bindLight = useStableAction((finish: ArrivalLightFinish): (() => void) => {
    lightFinish.current = finish
    return () => { if (lightFinish.current === finish) lightFinish.current = undefined }
  })
  const [focus] = useState(createLoginFocus)
  const dismissTask = useRef<ReturnType<typeof setTimeout> | undefined>()
  const animate = useStableAction((change: () => void): Promise<void> => new Promise(resolve => {
    scheduleUI(() => {
      if (!alive.current) { resolve(); return }
      void withAnimation(accountCardAnimation(), "removed", change).then(resolve)
    })
  }))
  const accept = useStableAction((id: string): void => { arrival?.controller.authenticated(arrival.token, id) })
  const morph = useStableAction((id: string): Promise<void> => new Promise(resolve => {
    scheduleUI(() => {
      if (!alive.current) { resolve(); return }
      void withAnimation(accountArrivalMorphAnimation(), "logicallyComplete", () => {
        const width = arrival?.controller.insertionFrame()?.width ?? loginTarget.width, cardHeight = accountCardHeight(wide)
        setPose({ id, inserting: false, frame: { x: (props.viewport.width - width) / 2,
          y: loginTarget.y + (loginTarget.height - cardHeight) / 2, width, height: cardHeight } })
      }).then(resolve)
    })
  }))
  const prepare = useStableAction(async (): Promise<Rect | undefined> => {
    const frame = await arrival?.controller.prepareInsertion()
    return frame && arrival?.transform(frame)
  })
  const insert = useStableAction((frame: Rect): Promise<void> => animate(() => {
    if (pose) model.moveToFront(pose.id)
    arrival?.controller.insert(arrival.token)
    setPose(previous => previous && ({ ...previous, frame, inserting: true }))
    props.onExpandedChange(false)
  }))
  const finished = useStableAction((): void => {
    // 正常路径已在移动开始时撤蒙层；布局宿主卸载等无目标情况也必须交还保存的账号。
    if (!pose?.inserting) {
      if (pose) model.moveToFront(pose.id)
      arrival?.controller.insert(arrival.token)
    }
    props.onExpandedChange(false)
    props.onClosed()
  })
  const settled = useStableAction(async (succeeded: boolean): Promise<void> => { await lightFinish.current?.(succeeded) })
  const [flow] = useState(() => createAccountArrival({ authenticated: accept, morph, revealed: () => revealed.write(true), settled, prepare, insert, finished }))
  const authenticated = useStableAction((id: string, refresh: Promise<boolean>): void => { void flow.begin(id, refresh) })
  const dismiss = useStableAction((): void => {
    if (flow.authenticated() || dismissTask.current !== undefined) return
    const finish = (): void => {
      dismissTask.current = undefined
      if (!alive.current || flow.authenticated()) return
      model.cancelAdd(); close.current()
    }
    // 统一覆盖关闭、取消与蒙层入口；先退出输入焦点，再跨一轮开始纸面回缩。
    if (focus.blur()) dismissTask.current = scheduleUI(finish)
    else finish()
  })
  const summary = useMemo(() => <AccountAddSummary kind={kind} wide={wide} width={props.source.width} />, [kind, wide, props.source.width])
  const form = useMemo(() => <AddAccount model={model} verification={verification} close={dismiss} wide={wide}
    maxHeight={loginTarget.height} onHeight={updateHeight} authenticated={arrival ? authenticated : undefined} focus={focus} />,
  [model, verification, dismiss, wide, loginTarget.height, updateHeight, arrival, authenticated, focus])
  useEffect(() => () => { alive.current = false; clearTimeout(dismissTask.current); flow.dispose(); model.cancelAdd() }, [model, flow])
  const paper = useMemo(() => <AccountPaperSurface drawShadow={false} />, [])
  const target = pose?.frame ?? loginTarget
  return <AccountExpansion {...props} target={target} targetRadius={pose ? 24 : 28} targetSurface={arrival ? paper : undefined} docking={pose?.inserting}
    rotation3DEffect={arrival ? { degrees: pose ? 180 : 0, axis: { x: 1, y: 0, z: 0 }, perspective: 0.35 } : undefined}
    sourceRadius={kind === "grid" ? 24 : 13} summary={summary}
    bindClose={action => { close.current = action; props.bindClose(dismiss) }}>
    {arrival ? <ZStack alignment="topLeading" frame={{ width: target.width, height: target.height, alignment: "topLeading" }}>
      <VStack spacing={0} frame={{ width: loginTarget.width, height: loginTarget.height }} opacity={pose ? 0 : 1}
        animation={{ animation: accountArrivalContentAnimation(false), value: !!pose }}
        allowsHitTesting={!pose} accessibilityHidden={!!pose}>{form}</VStack>
      <VStack spacing={0} transition={Transition.identity()} frame={{ width: target.width, height: accountCardHeight(wide) }} opacity={pose ? 1 : 0}
        rotation3DEffect={{ degrees: 180, axis: { x: 1, y: 0, z: 0 }, perspective: 0.35 }}
        animation={{ animation: accountArrivalContentAnimation(true), value: !!pose }} allowsHitTesting={false} accessibilityHidden={!pose}>
        {pose ? <ArrivingAccountSummary id={pose.id} model={model} wide={wide} /> : null}
      </VStack>
      <AccountArrivalLight prepared={!!pose} source={revealed} width={target.width} height={accountCardHeight(wide)} bindFinish={bindLight} />
    </ZStack> : form}
  </AccountExpansion>
}
// 刷新状态与 App 数量只更新这张摘要，不传播给移动纸面、列表或登录表单。
const ArrivingAccountSummary = ({ id, model, wide }: { id: string; model: AccountsModel; wide: boolean }): VirtualNode | null => {
  const { account, operation } = useBusState(model.account(id))
  return account ? <AccountSummary decorated={false} account={account} operation={operation} progress={model.progress} wide={wide} /> : null
}
