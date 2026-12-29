import { AppConfig } from "../../constants/AppConfig"
import { createGlobalState } from "../../modules/createGlobalStateUtils"
import { isRsdPaired } from "../../services/rsd"

const pairingToastDuration = 10 * 60
const setDuration = (_current: number | undefined, duration?: number) => duration

export const pairingPrompt = createGlobalState<number | undefined, typeof setDuration>(setDuration, undefined)

export const ensureDevicePairing = () => {
  if (AppConfig.install.method !== "loopback" || isRsdPaired()) return true
  pairingPrompt.dispatchState(pairingToastDuration)
  return false
}
