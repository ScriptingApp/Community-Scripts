import { useEffect, useRef, useState } from "scripting"
import type { TestFlightUpdateData } from "../updates/useTestFlightUpdates"
import type { TestFlightCatalogRow } from "./catalog"
import type { TestFlightListMotion } from "./testFlightListMotion"
import { useTestFlightListRows } from "./useTestFlightListRows"

type CatalogFrame = {
  rows: TestFlightCatalogRow[]
  selectedAccount?: string
  selectionPhase?: "login" | "catalog"
  catalogLoading: boolean
  hasSignedInAccounts: boolean
  failedAccounts: string[]
}

export const useTestFlightListFrame = (catalog: CatalogFrame, data: TestFlightUpdateData, motion: TestFlightListMotion) => {
  const live = { ...catalog, ...data }
  const displayed = useRef(live)
  const pending = useRef(false)
  const [, reconcile] = useState(0)
  const [retry] = useState(() => () => {
    if (!pending.current) return
    pending.current = false
    reconcile(value => value + 1)
  })
  useEffect(() => () => { motion.cancelSettled(retry) }, [motion, retry])

  if (!motion.busy) {
    displayed.current = live
    pending.current = false
  } else {
    const previous = displayed.current
    pending.current = live.rows !== previous.rows || live.installed !== previous.installed || live.updates !== previous.updates ||
      live.selectedAccount !== previous.selectedAccount || live.selectionPhase !== previous.selectionPhase ||
      live.catalogLoading !== previous.catalogLoading || live.hasSignedInAccounts !== previous.hasSignedInAccounts ||
      live.failedAccounts.length !== previous.failedAccounts.length ||
      live.failedAccounts.some((account, index) => account !== previous.failedAccounts[index])
  }
  useEffect(() => {
    if (pending.current) motion.whenSettled(retry)
  }, [catalog.rows, catalog.selectedAccount, catalog.selectionPhase, catalog.catalogLoading,
    catalog.hasSignedInAccounts, catalog.failedAccounts, data, motion, retry])
  const frame = displayed.current
  const rows = useTestFlightListRows(frame.rows, frame.installed, frame.updates)
  return { ...frame, rows }
}
