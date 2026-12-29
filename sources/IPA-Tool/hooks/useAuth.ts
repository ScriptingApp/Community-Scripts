import { createGlobalState } from "../modules/createGlobalStateUtils"
import {
  apiDeleteAuthSession, apiLogin, apiSwitchAuthSession, readAuthAccounts, readAuthSnapshot, readAuthState,
} from "../services/api/auth"

export type AccountSummary = ReturnType<typeof readAuthAccounts>[number]

const useHook = createGlobalState(
  (_, snapshot: ReturnType<typeof readAuthSnapshot>) => snapshot,
  readAuthSnapshot(),
)

export const getAuthStateSnapshot = readAuthState
export const reloadPersistedAuth = () => {
  const snapshot = readAuthSnapshot()
  if ((useHook.getState().accounts.length === 0) !== (snapshot.accounts.length === 0)) {
    void withAnimation(() => { useHook.dispatchState(snapshot) })
    return
  }
  useHook.dispatchState(snapshot)
}

export const useAuth = () => {
  const [state] = useHook()

  const login = async (appleId: string, password: string, code: string) => {
    await apiLogin({ appleId, password, code })
    reloadPersistedAuth()
  }

  const switchAuthSession = async (account: string) => {
    apiSwitchAuthSession(account)
    reloadPersistedAuth()
  }

  const deleteAccount = async (account: string) => {
    try {
      await apiDeleteAuthSession(account)
    } finally {
      reloadPersistedAuth()
    }
  }

  const deselectAccount = () => {
    apiSwitchAuthSession(null)
    reloadPersistedAuth()
  }

  return {
    get authState() { return state.authState },
    get accounts() { return state.accounts },
    login, deselectAccount, switchAuthSession, deleteAccount,
  }
}
