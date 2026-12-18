import type { TestFlightApp } from "../../../services/api/testFlight"
import type { TestFlightCatalogItem } from "../../../services/api/testFlightCatalog"
import type { InstalledTestFlightApp, TestFlightUpdate } from "../../../services/api/testFlightUpdates"

export type CachedCatalog = Map<string, TestFlightApp[]>
export type TestFlightCatalogRow = Omit<TestFlightCatalogItem, "sourceAccounts"> & { cold: boolean }

export const matchesTestFlightSearch = (app: TestFlightApp, term: string) =>
  [app.name, app.id, app.bundleId].some(value => value.toLowerCase().includes(term))

export type TestFlightListRow = { id: string; cold: boolean } & (
  (Omit<TestFlightCatalogRow, "id" | "cold"> & { local?: InstalledTestFlightApp; update?: TestFlightUpdate }) |
  { app?: undefined; local: InstalledTestFlightApp; update: TestFlightUpdate }
)

export const matchesTestFlightListSearch = ({ app, local, update }: TestFlightListRow, term: string) =>
  !term || (app && matchesTestFlightSearch(app, term)) ||
  (local && (local.bundleId.toLowerCase().includes(term) || local.name?.toLowerCase().includes(term))) ||
  (update && matchesTestFlightSearch(update.app, term))
