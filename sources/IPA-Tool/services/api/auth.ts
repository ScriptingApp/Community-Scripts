import { AuthService, notifyTestFlightAccountsChanged, TestFlightService, type LoginParams } from "../appleStore"
import { currentStoreAccount, readStoreAccounts, storefrontCode } from "../appleStore/runtime/storeAccounts"
import { removePurchasedAppsSnapshots } from "../../modules/PurchasedAppsCache"

export { LoginVerificationRequiredError } from "../appleStore/runtime/errors"

const accountSummary = ({ account, username, storefrontId, cardColor, password }: ReturnType<typeof readStoreAccounts>["accounts"][number]) =>
  ({ account, username, storeFront: storefrontCode(storefrontId), cardColor, password })

export const readAuthState = (state = readStoreAccounts()) => {
  const active = currentStoreAccount(state)
  return active
    ? { isLoggedIn: true, account: active.account, username: active.username, storeFront: storefrontCode(active.storefrontId) }
    : { isLoggedIn: false, account: "", username: "", storeFront: "" }
}

export const readAuthAccounts = () => readStoreAccounts().accounts.map(accountSummary)

export const readAuthSnapshot = () => {
  const state = readStoreAccounts()
  return { authState: readAuthState(state), accounts: state.accounts.map(accountSummary) }
}
export const apiLogin = async (params: LoginParams) => {
  await AuthService.login(params)
  notifyTestFlightAccountsChanged()
}
export const apiSwitchAuthSession = (account: string | null) => AuthService.switchSession(account)
export const apiDeleteAuthSession = async (account: string) => {
  await AuthService.removeSession(account, () => TestFlightService.deleteAccount(account))
  notifyTestFlightAccountsChanged()
  await removePurchasedAppsSnapshots(account)
}
