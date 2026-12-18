import { useMemo, useRef } from "scripting"
import type { InstalledTestFlightApp, TestFlightUpdate } from "../../../services/api/testFlightUpdates"
import type { TestFlightCatalogRow, TestFlightListRow } from "./catalog"

const bundleKey = ({ bundleId }: { bundleId: string }) => bundleId.toLowerCase()

export const useTestFlightListRows = (catalog: TestFlightCatalogRow[], installed: InstalledTestFlightApp[] | undefined,
  updates: TestFlightUpdate[]): TestFlightListRow[] => {
  const previous = useRef(new Map<string, { source?: TestFlightCatalogRow; row: TestFlightListRow }>())

  return useMemo(() => {
    const localByBundle = new Map(installed?.map(app => [bundleKey(app), app]))
    const updatesByBundle = new Map(updates.map(update => [bundleKey(update.app), update]))
    const catalogByBundle = new Map<string, TestFlightCatalogRow>()
    for (const row of catalog) {
      const id = bundleKey(row.app) || row.id
      if (!catalogByBundle.has(id)) catalogByBundle.set(id, row)
    }
    const available: TestFlightListRow[] = []
    const open: TestFlightListRow[] = []
    const download: TestFlightListRow[] = []
    const next = new Map<string, { source?: TestFlightCatalogRow; row: TestFlightListRow }>()
    for (const id of new Set([...localByBundle.keys(), ...catalogByBundle.keys()])) {
      const local = localByBundle.get(id)
      const source = catalogByBundle.get(id)
      const update = local ? updatesByBundle.get(id) : undefined
      const cached = previous.current.get(id)
      let row: TestFlightListRow
      if (cached && cached.source === source && cached.row.local === local && cached.row.update === update) {
        row = cached.row
      } else if (source) {
        row = { ...source, id, local, update, cold: !local && source.cold }
      } else if (local && update) {
        row = { id, local, update, cold: false }
      } else continue
      next.set(id, { source, row })
      if (update) available.push(row)
      else if (local) open.push(row)
      else download.push(row)
    }
    previous.current = next
    return [...available, ...open, ...download]
  }, [catalog, installed, updates])
}
