import { resetConfig } from "../../../constants/AppConfig"
import { reloadPersistedAuth } from "../../../hooks/useAuth"
import { syncTestFlightPreferences } from "../../../hooks/useTestFlightPreferences"
import { clearResettableResources } from "../../../utils/clearAppResources"
import { resetRsd } from "../../../services/rsd"

export const resetAppConfiguration = () => resetRsd(async () => {
  await clearResettableResources()
  reloadPersistedAuth()
  syncTestFlightPreferences()
  resetConfig()
})
