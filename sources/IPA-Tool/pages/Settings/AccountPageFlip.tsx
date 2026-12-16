import { GeometryReader, ScrollView, VStack, ZStack, modifiers, useEffect, useObservable, type Size } from "scripting"

const pageFrame = { maxWidth: "infinity", maxHeight: "infinity" } as const
const faceFrame = { maxWidth: "infinity" } as const
const turnAnimation = Animation.smooth({ duration: 0.64 })
const wideLoginWidth = 760
const compactLoginHeight = 460
const wideLoginBottomInset = 100

export default function AccountPageFlip({ showsAccounts, accounts, login }: {
  showsAccounts: boolean
  accounts: (viewport: Size) => JSX.Element
  login: JSX.Element
}) {
  const progress = useObservable(showsAccounts ? 1 : 0)
  const pose = progress.value
  const animation = { value: pose, animation: turnAnimation }
  const isMac = Device.isiOSAppOnMac

  useEffect(() => {
    if (showsAccounts) Keyboard.hide()
    void withAnimation(turnAnimation, () => {
      progress.setValue(showsAccounts ? 1 : 0)
    })
  }, [showsAccounts])

  const renderScroll = (size: Size) => {
    const wideLogin = size.width >= wideLoginWidth && size.height > compactLoginHeight
    const bottomInset = wideLogin ? Math.min(wideLoginBottomInset, size.height - compactLoginHeight) : 0
    const loginHeight = isMac || wideLogin ? size.height : undefined

    return (
      <ScrollView frame={pageFrame} scrollDismissesKeyboard="interactively">
        {/* Keep both faces mounted; only this outer view owns scrolling. */}
        <ZStack alignment="top" frame={faceFrame}>
          <VStack spacing={0} frame={loginHeight ? { ...faceFrame, minHeight: loginHeight } : faceFrame}
            modifiers={modifiers()
              .opacity(1 - pose)
              .rotation3DEffect({ degrees: -180 * pose, axis: { y: 1 }, anchor: "center", perspective: 0.5 })
              .animation(animation)}
            allowsHitTesting={!showsAccounts} disabled={showsAccounts} accessibilityHidden={showsAccounts}>
            <VStack spacing={0} padding={bottomInset ? { bottom: bottomInset } : undefined}>
              {login}
            </VStack>
          </VStack>
          <VStack spacing={0} frame={faceFrame}
            modifiers={modifiers()
              .opacity(pose)
              .rotation3DEffect({ degrees: 180 * (1 - pose), axis: { y: 1 }, anchor: "center", perspective: 0.5 })
              .animation(animation)}
            allowsHitTesting={showsAccounts} disabled={!showsAccounts} accessibilityHidden={!showsAccounts}>
            {accounts(size)}
          </VStack>
        </ZStack>
      </ScrollView>
    )
  }

  return <GeometryReader>{({ size }) => renderScroll(size)}</GeometryReader>
}
