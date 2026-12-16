import { createGlobalState } from "../modules/createGlobalStateUtils"
import { readTestFlightPreferences, writeTestFlightPreferences } from "../utils/testFlightPreferences"

type Preferences = ReturnType<typeof readTestFlightPreferences>
const preferencesStore = createGlobalState(
  (_, preferences: Preferences) => preferences,
  readTestFlightPreferences(),
)

const selectEnvironment = ({ environment }: Preferences) => environment
const selectRegion = ({ fallbackRegion }: Preferences) => fallbackRegion
export const useTestFlightDownloadEnvironment = () => preferencesStore.useSelector(selectEnvironment)
export const useTestFlightFallbackRegion = () => preferencesStore.useSelector(selectRegion)
export const getTestFlightDownloadEnvironment = () => preferencesStore.getState().environment
export const syncTestFlightPreferences = () => { preferencesStore.dispatchState(readTestFlightPreferences()) }

export const setTestFlightPreferences = (preferences: Partial<Preferences>) => {
  if (!writeTestFlightPreferences(preferences)) return false
  syncTestFlightPreferences()
  return true
}
