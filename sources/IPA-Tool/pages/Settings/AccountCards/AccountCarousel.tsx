import {
  Button, Capsule, DragGesture, HStack, Image, ProgressView, Rectangle, RoundedRectangle,
  VStack, ZStack, useEffect, useMemo, useObservable, useRef, useState,
  type DragGestureDetails, type LinearGradient, type Size, type VirtualNode,
} from "scripting"
import { tr } from "../../../localization"
import { AccountCard, accountRegion, type AccountCardIdentity } from "./AccountCard"
import { AccountCardActions, type AccountDeckMotion } from "./AccountCardActions"
import { accountCarouselLayout, accountCardShape, accountControlSize, clampCardValue } from "./accountCardGeometry"

const snapAnimation = Animation.spring({ response: 0.46, dampingFraction: 0.82 })
const membershipAnimation = Animation.smooth({ duration: 0.42 })
const stackedCardRemoval = Transition.opacity().combined(Transition.scale(0.94))
const maxPagerDots = 7
const makeReflectionMask = (upper: number, middle: number, lower: number): LinearGradient => ({
  stops: [
    { color: "rgba(255,255,255,0.97)", location: 0 },
    { color: `rgba(255,255,255,${upper})`, location: 0.18 },
    { color: `rgba(255,255,255,${middle})`, location: 0.43 },
    { color: `rgba(255,255,255,${lower})`, location: 0.72 },
    { color: "clear", location: 1 },
  ],
  startPoint: "top",
  endPoint: "bottom",
})
const portraitReflectionMask = makeReflectionMask(0.86, 0.55, 0.20)
const landscapeReflectionMask = makeReflectionMask(0.80, 0.43, 0.12)

function Reflection({ width, height, depth, portrait, dark, children }: {
  width: number; height: number; depth: number; portrait: boolean; dark: boolean; children: VirtualNode
}) {
  return (
    <ZStack alignment="top" frame={{ width, height: depth }} clipped
      mask={<RoundedRectangle cornerRadius={accountCardShape.cornerRadius}
        fill={portrait ? portraitReflectionMask : landscapeReflectionMask} frame={{ width, height: depth }} />}
      allowsHitTesting={false} accessibilityHidden>
      <ZStack frame={{ width, height }} scaleEffect={{ x: 1, y: -1, anchor: "center" }}
        offset={{ x: 0, y: (height - depth) / 2 }} opacity={dark ? 0.59 : 0.58}
        brightness={dark ? 0.035 : -0.13} blur={Device.isiPhone ? 2 : 2.4} saturation={0.82}>
        {children}
      </ZStack>
    </ZStack>
  )
}

type Props = {
  accounts: readonly AccountCardIdentity[]
  viewport: Size
  active: string
  pending: string
  locked: boolean
  dark: boolean
  onSelect: (account: string) => void
  onLogin: (account: string) => void
  onDelete: (account: string) => void
}

type Deck = { accounts: Props["accounts"]; active: string; focus?: string }

export default function AccountCarousel({
  accounts: nextAccounts, viewport, active: nextActive, pending, locked, dark, onSelect, onLogin, onDelete,
}: Props) {
  const [deck, setDeck] = useState<Deck>(() => ({
    accounts: nextAccounts, active: nextActive,
    focus: nextAccounts.some(account => account.account === nextActive) ? nextActive : nextAccounts[0]?.account,
  }))
  const { accounts, active, focus } = deck
  const single = accounts.length === 1
  const { portrait, cardWidth, cardHeight, reflectionHeight, reflectionGap, pairHeight, distance, topInset, trackPadding, actionsOffset, pagerSpacing } =
    accountCarouselLayout(viewport.width, viewport.height, single, Device.isiPhone)
  const [drag, setDrag] = useState<number | null>(null)
  const dragAxis = useRef<"horizontal" | "vertical" | undefined>(undefined)
  const dragAmount = useRef(0)
  const pendingMotion = useRef<Promise<void> | undefined>(undefined)
  const motion = useObservable<AccountDeckMotion>("idle")
  const last = accounts.length - 1
  const index = Math.max(0, accounts.findIndex(account => account.account === focus))
  const focusedAccount = accounts[index]
  const actionTarget = useRef<string | undefined>(undefined)
  actionTarget.current = locked ? undefined : focusedAccount?.account
  const resetDrag = () => {
    dragAxis.current = undefined
    dragAmount.current = 0
    setDrag(null)
  }
  const animateDeck = (curve: Animation, apply: () => void, completion: "logicallyComplete" | "removed" = "removed") => {
    motion.setValue(dragAmount.current === 0 ? "turning" : "snapping")
    const animation = withAnimation(curve, completion, apply)
    pendingMotion.current = animation
    const finish = () => {
      if (pendingMotion.current !== animation) return
      pendingMotion.current = undefined
      motion.setValue("idle")
    }
    void animation.then(finish, finish)
  }
  useEffect(() => {
    if (accounts === nextAccounts && active === nextActive) return
    const membershipChanged = accounts.length !== nextAccounts.length ||
      accounts.some((row, position) => row.account !== nextAccounts[position]?.account)
    const followsActive = nextActive !== active && nextAccounts.some(row => row.account === nextActive) &&
      (!membershipChanged || !accounts.some(row => row.account === nextActive))
    const nextFocus = followsActive ? nextActive
      : nextAccounts.some(row => row.account === focus) ? focus
      : nextAccounts[Math.min(index, nextAccounts.length - 1)]?.account
    const apply = () => {
      if (membershipChanged || nextFocus !== focus) resetDrag()
      setDeck({ accounts: nextAccounts, active: nextActive, focus: nextFocus })
    }
    if (membershipChanged && accounts.length && nextAccounts.length) {
      animateDeck(membershipAnimation, apply, "logicallyComplete")
      return
    }
    apply()
  }, [nextAccounts, nextActive])
  useEffect(() => {
    if (locked || single) resetDrag()
  }, [locked, single])

  const faces = useMemo(() => accounts.map(account => {
    const props = { account, width: cardWidth, height: cardHeight, portrait, single, active: active === account.account, dark }
    const makePair = (showsIdentity: boolean) => {
      const card = { ...props, showsIdentity }
      return { face: <AccountCard {...card} />, mirror: <AccountCard {...card} /> }
    }
    const center = makePair(true)
    return { center, side: portrait ? makePair(false) : center }
  }), [accounts, cardWidth, cardHeight, portrait, single, active, dark])
  const membershipTransitions = useMemo(() => {
    const travel = (viewport.width + cardWidth) / 2
    const right = Transition.offset({ x: travel, y: 0 })
    const left = Transition.offset({ x: -travel, y: 0 })
    return {
      exitLeft: Transition.asymmetric(right, left),
      exitRight: right,
      exitStacked: Transition.asymmetric(right, stackedCardRemoval),
    }
  }, [viewport.width, cardWidth])

  const settle = (target: number) => {
    const targetIndex = clampCardValue(target, 0, last)
    const account = accounts[targetIndex]
    if (!account || (targetIndex === index && dragAmount.current === 0)) {
      resetDrag()
      return
    }
    animateDeck(snapAnimation, () => {
      setDeck(current => ({ ...current, focus: account.account }))
      resetDrag()
    })
  }
  const onChanged = ({ translation }: DragGestureDetails) => {
    if (single || locked) return
    dragAxis.current ??= Math.abs(translation.width) >= Math.abs(translation.height) ? "horizontal" : "vertical"
    if (dragAxis.current !== "horizontal") return
    const progress = translation.width / distance
    const bounded = clampCardValue(progress, Math.max(index - last, -1), Math.min(index, 1))
    dragAmount.current = bounded + clampCardValue(progress - bounded, -0.45, 0.45) * 0.18
    setDrag(dragAmount.current)
  }
  const onEnded = ({ translation, predictedEndTranslation }: DragGestureDetails) => {
    const horizontal = dragAxis.current === "horizontal"
    dragAxis.current = undefined
    if (single || !horizontal) return
    const progress = translation.width / distance
    const projected = predictedEndTranslation.width / distance
    const flick = Math.abs(progress) > 0.10 && Math.abs(projected) > 0.52 && Math.sign(progress) === Math.sign(projected)
    const direction = !locked && (Math.abs(progress) > 0.40 || flick) ? Math.sign(progress) : 0
    settle(index - direction)
  }
  if (!focusedAccount) return <Rectangle fill="clear" frame={{ height: 0 }} />
  const focusedId = focusedAccount.account
  const shadowColor = dark ? "rgba(0,0,0,0.37)" : "rgba(44,69,108,0.21)"
  const action = (run: (account: string) => void, account = focusedId) => () => {
    if (account === actionTarget.current && !pendingMotion.current && dragAxis.current !== "horizontal") run(account)
  }
  const accessibilityActions = [
    ...(!locked && index > 0 ? [{ name: tr("上一个账号"), action: () => settle(index - 1) }] : []),
    ...(!locked && index < last ? [{ name: tr("下一个账号"), action: () => settle(index + 1) }] : []),
  ]
  const track = (
    <ZStack frame={{ width: viewport.width, height: pairHeight + trackPadding }}
      contentShape="rect" clipped
      overlay={{
        alignment: "center",
        content: (
          <VStack offset={{ x: actionsOffset, y: (cardHeight - pairHeight) / 2 }}>
            <AccountCardActions locked={locked} drag={drag} motion={motion}
              onLogin={action(onLogin)} onDelete={action(onDelete)} />
          </VStack>
        ),
      }}
      simultaneousGesture={DragGesture({ minDistance: 9 }).onChanged(onChanged).onEnded(onEnded)}>
      <Rectangle fill="clear" contentShape="rect" />
      {faces.map(({ center, side }, candidate) => {
        const { account: id, storeFront, username } = accounts[candidate]
        const relative = candidate - index + (drag ?? 0)
        const separation = Math.abs(relative)
        const proximity = 1 - clampCardValue(separation, 0, 1)
        const angle = portrait ? 47 : 43
        const sideRotation = -clampCardValue(relative * angle, -angle, angle) || 0
        const scale = 0.88 + proximity * 0.12
        const focused = id === focusedId
        const { face, mirror } = focused ? center : side
        const isActive = id === active
        const transition = accounts.length > 2 ? membershipTransitions.exitStacked
          : candidate < index || (focused && candidate === 0) ? membershipTransitions.exitLeft : membershipTransitions.exitRight
        const selectCard = action(onSelect, id)
        return (
          <ZStack key={id} frame={{ width: cardWidth, height: pairHeight, alignment: "top" }}
            offset={{ x: relative * distance, y: (1 - proximity) * 9 }}
            scaleEffect={{ x: scale, y: scale, anchor: "center" }}
            zIndex={10 - separation} transition={transition}
            allowsHitTesting={focused} accessibilityHidden={!focused}>
            <VStack spacing={reflectionGap} frame={{ width: cardWidth, height: pairHeight, alignment: "top" }}
              rotation3DEffect={{ degrees: sideRotation, axis: { y: 1 }, anchor: { x: 0.5, y: 0.36 }, perspective: 0.23 }}>
              <ZStack frame={{ width: cardWidth, height: cardHeight }}
                shadow={{ color: shadowColor, radius: 12, x: relative * -5, y: 8 }}>
                {face}
                <Button action={selectCard} buttonStyle="plain" disabled={locked}
                  accessibilityLabel={focused ? [username !== id ? username : "", id, accountRegion(storeFront)].filter(Boolean).join(", ") : undefined}
                  accessibilityValue={pending === id ? tr("正在切换") : isActive ? tr("当前账号") : tr("已保存")}
                  accessibilityHint={isActive ? tr("取消选择此账号") : tr("切换到此账号")}
                  accessibilityAddTraits={isActive ? "isSelected" : undefined}
                  contextMenu={focused && isActive && !locked ? {
                    menuItems: <Button title={tr("取消选择此账号")} systemImage="checkmark.circle" action={selectCard} />,
                  } : undefined}
                  accessibilityActions={focused && accessibilityActions.length ? accessibilityActions : undefined}>
                  <Rectangle fill="clear" frame={{ width: cardWidth, height: cardHeight }} contentShape="rect" />
                </Button>
                {pending === id ? <ProgressView accessibilityLabel={tr("正在切换账号")} /> : null}
              </ZStack>
              <Reflection width={cardWidth} height={cardHeight} depth={reflectionHeight} portrait={portrait} dark={dark}>{mirror}</Reflection>
            </VStack>
          </ZStack>
        )
      })}
    </ZStack>
  )

  const pageArrow = (direction: -1 | 1) => {
    const previous = direction < 0
    const target = index + direction
    const disabled = locked || target < 0 || target > last
    return (
      <Button buttonStyle="plain" disabled={disabled} opacity={disabled ? 0.33 : 1}
        accessibilityLabel={previous ? tr("上一个账号") : tr("下一个账号")}
        accessibilityValue={`${index + 1} / ${accounts.length}`} action={() => { if (!disabled) settle(target) }}>
        <Image systemName={previous ? "chevron.left" : "chevron.right"} font={14} fontWeight="semibold"
          frame={{ width: accountControlSize, height: accountControlSize }} contentShape="rect" />
      </Button>
    )
  }
  const dotStart = clampCardValue(index - Math.floor(maxPagerDots / 2), 0, Math.max(0, accounts.length - maxPagerDots))
  const footerInk = dark ? "#E3EDF7" : "#243849"

  return (
    <VStack spacing={pagerSpacing} frame={{ width: viewport.width }} padding={{ top: topInset, bottom: 12 }}>
      {track}
      {!single ? (
        <HStack spacing={10} frame={{ height: accountControlSize }} foregroundStyle={footerInk}
          transition={Transition.opacity()} zIndex={pagerSpacing < 0 ? 1 : undefined}>
          {pageArrow(-1)}
          <HStack spacing={5} accessibilityHidden>
            {accounts.slice(dotStart, dotStart + maxPagerDots).map((account, position) => (
              <Capsule key={account.account} fill={footerInk} opacity={dotStart + position === index ? 1 : 0.36}
                frame={{ width: dotStart + position === index ? 16 : 6, height: 5 }} />
            ))}
          </HStack>
          {pageArrow(1)}
        </HStack>
      ) : null}
    </VStack>
  )
}
