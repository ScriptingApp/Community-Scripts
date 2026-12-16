import { Button, EmptyView, Image, Navigation, NavigationLink, NavigationStack, ZStack, useEffect, useRef, useState } from "scripting"
import CloseButton from "../../components/CloseButton"
import { PageBackground } from "../../components/EditableGlassListPipeline"
import { useAuth } from "../../hooks/useAuth"
import { readAuthAccounts } from "../../services/api/auth"
import AccountCards from "./AccountCards"
import ConfigView from "./Config"
import GlassLoginView from "./Login"
import AccountPageFlip from "./AccountPageFlip"
import { tr, type AppLanguage } from "../../localization"

const pageFrame = { maxWidth: "infinity", maxHeight: "infinity" } as const
const macLoginSheetFrame = { idealWidth: 504, idealHeight: 400 }

// Keep the action inside its own component; inline toolbar insertion reproduced an extra invocation in the regression test.
function AddAccountToolbarButton({ action, disabled }: { action: () => void; disabled: boolean }) {
  return <Button title="" systemImage="plus" accessibilityLabel={tr("添加账号")} disabled={disabled} action={action} />
}

export function SettingsView(_props: { language?: AppLanguage } = {}) {
  const { authState, accounts, login, deselectAccount, switchAuthSession, deleteAccount } = useAuth()
  const [loginRoute, setLoginRoute] = useState<{
    id: number
    account?: { account: string; password: string }
  } | null>(null)
  const currentLogin = useRef<typeof loginRoute>(null)
  const nextLoginId = useRef(0)
  const [authenticating, setAuthenticating] = useState(false)
  const hasAccounts = accounts.length > 0
  const cardFace = useRef({ accounts, activeAccount: authState.account })
  // Retain the outgoing card data when deleting the final account.
  if (hasAccounts) cardFace.current = { accounts, activeAccount: authState.account }
  const openLogin = (account?: { account: string; password: string }) => {
    const savedAccounts = readAuthAccounts()
    if (currentLogin.current || !savedAccounts.length || (account && !savedAccounts.some(item => item.account === account.account))) return
    const route = { id: ++nextLoginId.current, account }
    currentLogin.current = route
    setLoginRoute(route)
  }
  const closeLogin = (id?: number) => {
    if (id !== undefined && currentLogin.current?.id !== id) return
    currentLogin.current = null
    setLoginRoute(null)
    setAuthenticating(false)
  }
  useEffect(() => {
    // Count changes can only close a sheet, never open one.
    if (!hasAccounts) closeLogin()
  }, [hasAccounts])
  const routeStillValid = hasAccounts && (!loginRoute?.account || accounts.some(item => item.account === loginRoute.account!.account))

  return (
    <NavigationStack>
      <ZStack
        frame={pageFrame}
        navigationTitle={tr("账号")}
        navigationBarTitleDisplayMode="large"
        toolbar={{
          topBarLeading: <CloseButton />,
          topBarTrailing: hasAccounts ? (
            <AddAccountToolbarButton disabled={loginRoute !== null} action={() => openLogin()} />
          ) : undefined,
          primaryAction: (
            <NavigationLink accessibilityLabel={tr("设置")} destination={<ConfigView dismiss={Navigation.useDismiss()} />}>
              <Image systemName="gear" />
            </NavigationLink>
          ),
        }}
        sheet={{
          isPresented: routeStillValid && loginRoute !== null,
          onChanged: presented => {
            if (!presented && loginRoute) closeLogin(loginRoute.id)
          },
          content: loginRoute ? (
            <NavigationStack presentationSizing={Device.isiOSAppOnMac ? "fitted" : undefined}
              frame={Device.isiOSAppOnMac ? macLoginSheetFrame : undefined}>
              <ZStack
                navigationBarTitleDisplayMode="inline"
                interactiveDismissDisabled={authenticating}
                toolbar={{ cancellationAction: <Button title={tr("关闭")} systemImage="xmark"
                  allowsHitTesting={!authenticating} action={() => { if (!authenticating) closeLogin(loginRoute.id) }} /> }}
              >
                <PageBackground />
                <GlassLoginView key={loginRoute.id} login={login} account={loginRoute.account}
                  title={loginRoute.account ? tr("重新登录") : tr("添加 Apple 账号")}
                  onSubmittingChange={value => { if (currentLogin.current?.id === loginRoute.id) setAuthenticating(value) }} onSuccess={() => closeLogin(loginRoute.id)} />
              </ZStack>
            </NavigationStack>
          ) : <EmptyView />,
        }}
      >
        <PageBackground />
        <AccountPageFlip showsAccounts={hasAccounts}
          accounts={viewport => <AccountCards {...cardFace.current} viewport={viewport}
            onSwitch={switchAuthSession} onDelete={deleteAccount} onDeselect={deselectAccount} onLogin={openLogin} />}
          login={<GlassLoginView login={login} sharedScroll />} />
      </ZStack>
    </NavigationStack>
  )
}

export default SettingsView
