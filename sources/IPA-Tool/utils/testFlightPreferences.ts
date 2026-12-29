import { AppResources } from "../constants/AppResources"
import { isTestFlightEnvironment, type TestFlightEnvironment } from "../types/TestFlightEnvironment"
import { countryCodeToStoreId } from "./countries"
import { readLocalResource, writeLocalResource } from "./localAppResources"

type TestFlightPreferences = {
  environment: TestFlightEnvironment
  fallbackRegion: string | null
}

const key = AppResources.testFlightEnvironment
const defaults: TestFlightPreferences = { environment: "default", fallbackRegion: "US" }

export const readTestFlightPreferences = (): TestFlightPreferences => {
  const saved = readLocalResource(key)
  if (!saved || typeof saved !== "object" || Array.isArray(saved) || Object.keys(saved).length !== 2)
    return defaults
  const { environment, fallbackRegion } = saved as Partial<TestFlightPreferences>
  if (!isTestFlightEnvironment(environment) ||
      (fallbackRegion !== null && (typeof fallbackRegion !== "string" || !countryCodeToStoreId(fallbackRegion))))
    return defaults
  return { environment, fallbackRegion }
}

export const writeTestFlightPreferences = (change: Partial<TestFlightPreferences>) =>
  writeLocalResource(key, { ...readTestFlightPreferences(), ...change })
