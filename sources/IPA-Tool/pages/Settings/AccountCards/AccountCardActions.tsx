import { Button, Capsule, Image, VStack, ZStack, modifiers } from "scripting"
import { tr } from "../../../localization"
import { accountControlSize } from "./accountCardGeometry"

const glass = Number.parseInt(Device.systemVersion, 10) >= 26 ? UIGlass.regular().interactive(false) : undefined
const targetFrame = { width: accountControlSize, height: accountControlSize }
const minimumOpacity = 0.56
const turnFade = Animation.smooth({ duration: 0.16 })
const turnRestore = Animation.smooth({ duration: 0.18 })

export type AccountDeckMotion = "idle" | "snapping" | "turning"

export function AccountCardActions({ locked, drag, motion, onLogin, onDelete }: {
  locked: boolean
  drag: number | null
  motion: Observable<AccountDeckMotion>
  onLogin: () => void
  onDelete: () => void
}) {
  const phase = motion.value
  const moving = drag !== null || phase !== "idle"
  const turning = phase === "turning"
  const progress = drag === null ? Number(turning) : Math.min(Math.abs(drag), 1)
  const disabled = locked || moving
  return (
    <VStack spacing={0} padding={{ vertical: 3 }} foregroundStyle="label"
      allowsHitTesting={!moving} accessibilityHidden={moving}
      modifiers={modifiers()
        .background(
          <ZStack allowsHitTesting={false} accessibilityHidden>
            {glass ? <Capsule fill="clear" glassEffect={{ glass, shape: "capsule" }} /> : null}
            <Capsule fill="thinMaterial" opacity={glass ? 0.36 : 1} />
          </ZStack>,
        )
        .opacity(1 - (1 - minimumOpacity) * progress)
        .animation({ value: turning, animation: turning ? turnFade : turnRestore })}>
      <Button buttonStyle="plain" disabled={disabled} accessibilityLabel={tr("重新登录")} action={onLogin}>
        <Image systemName="person.badge.key" font={16} fontWeight="medium" frame={targetFrame} contentShape="rect" />
      </Button>
      <Button buttonStyle="plain" role="destructive" disabled={disabled} accessibilityLabel={tr("删除账号")} action={onDelete}>
        <Image systemName="trash" font={16} fontWeight="medium" frame={targetFrame} contentShape="rect" />
      </Button>
    </VStack>
  )
}
