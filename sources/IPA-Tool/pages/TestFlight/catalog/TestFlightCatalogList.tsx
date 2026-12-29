import { Button, Group, HStack, ProgressView, Spacer, Text, VStack, useEffect, useMemo, useRef, useState, type VirtualNode } from "scripting"
import { canDirectlyInstallTestFlightBuild, enqueueTestFlightUpdates, type TestFlightApp } from "../../../services/api/testFlight"
import { matchesTestFlightListSearch, type TestFlightListRow } from "./catalog"
import TestFlightAppCard from "../shared/TestFlightAppCard"
import { downloadTestFlightPackageFromSwipe, matchingTestFlightDownloadAccount,
  testFlightDownloadSwipeModifiers } from "../shared/TestFlightDownloadSwipe"
import { downloadPackageSwipeButton } from "../../../components/DownloadPackageSwipe"
import { ensureDevicePairing } from "../../../components/DevicePairing/pairingPrompt"
import { downloadAccountPopover } from "../shared/TestFlightDownloadAccountPicker"
import type { TestFlightListMotion } from "./testFlightListMotion"
import { getTestFlightDownloadEnvironment } from "../../../hooks/useTestFlightPreferences"
import { showAlert } from "../../../localization/feedback"
import { useRsdStreamAvailable } from "../../../hooks/useRsdStreamAvailable"
import type { TestFlightEnvironment } from "../../../types/TestFlightEnvironment"

const rowStaggerMs = 50
const staggeredRows = 10
const feedbackFrame = { maxWidth: "infinity", minHeight: 104 } as const

type CardActions = {
  onOpenHistory: (account: string, app: TestFlightApp) => void
  openTitle: string; installedAccountValueFormat: string
}

function TestFlightCatalogCard({ row, onOpenHistory, openTitle, installedAccountValueFormat, streamAvailable }: CardActions & {
  row: TestFlightListRow
  streamAvailable: boolean
}) {
  const { local, update } = row
  const downloadAccounts = update ? update.downloadOptions.map(option => option.account) : row.app && row.downloadAccounts
  const iphoneDownloadAccounts = update ? update.downloadOptions.filter(option => option.iphoneCompatible).map(option => option.account)
    : row.app && row.iphoneDownloadAccounts
  const account = update ? matchingTestFlightDownloadAccount(downloadAccounts ?? [], update.installedAccount ?? undefined)
    ?? update.downloadOptions[0].account : row.app && row.account
  const app = row.app === undefined ? row.update.app : update?.app ?? row.app
  const [swipeSelection, setSwipeSelection] = useState<{ accounts: string[]; environment: TestFlightEnvironment }>()
  const build = app.latest
  const preferStream = streamAvailable && (!local || !!update) && canDirectlyInstallTestFlightBuild(app, build)
  const selectSwipeAccount = () => {
    if (!build) return
    const environment = getTestFlightDownloadEnvironment()
    const candidates = environment === "iphone" ? iphoneDownloadAccounts ?? downloadAccounts : downloadAccounts
    const preferred = matchingTestFlightDownloadAccount(candidates ?? [], update?.installedAccount ?? undefined)
    if (preferred) return downloadTestFlightPackageFromSwipe(preferred, app, build, environment)
    if (!candidates || candidates.length <= 1) {
      const owner = candidates ? candidates[0] : account
      return owner ? downloadTestFlightPackageFromSwipe(owner, app, build, environment) : undefined
    }
    if (ensureDevicePairing()) setSwipeSelection({ accounts: candidates, environment })
  }
  const swipe = build && account && preferStream ? downloadPackageSwipeButton(selectSwipeAccount) : undefined
  return (
    <VStack key={row.id} transition={Transition.opacity()}
      modifiers={account ? testFlightDownloadSwipeModifiers(account, app.id, build, !!downloadAccounts, swipe,
        build && swipeSelection ? downloadAccountPopover(swipeSelection.accounts, true, presented => {
          if (!presented) setSwipeSelection(undefined)
        }, owner => downloadTestFlightPackageFromSwipe(owner, app, build, swipeSelection.environment)) : undefined) : undefined}>
      {account ? (
        <TestFlightAppCard account={account} app={app} update={!!update} installedAccount={update?.installedAccount} preferStream={preferStream}
          installedAccountValueFormat={installedAccountValueFormat} downloadAccounts={downloadAccounts} iphoneDownloadAccounts={iphoneDownloadAccounts}
          openInstalled={local && !update ? { bundleId: local.bundleId, title: openTitle } : undefined}
          onOpenHistory={() => row.app ? onOpenHistory(row.account, row.app) : onOpenHistory(account, app)} />
      ) : null}
    </VStack>
  )
}

export default function TestFlightCatalogList({ rows, term, loadingLabel, failure, motion, onOpenHistory, openTitle, installedAccountValueFormat,
  selectedAccount, updateLabel, allTitle, skippedFormat }: CardActions & {
  rows: TestFlightListRow[]; term: string; motion: TestFlightListMotion
  loadingLabel?: string
  failure?: { message: string; retryTitle: string; retry: () => void }
  selectedAccount?: string
  updateLabel: string
  allTitle: string
  skippedFormat: string
}) {
  const [rendered, setRendered] = useState(() => rows.filter(row =>
    (!loadingLabel || row.local) && (term || !row.cold) && matchesTestFlightListSearch(row, term)))
  const published = useRef(rendered)
  const visible = useRef<Set<string> | undefined>(undefined)
  visible.current ??= new Set(rows.filter(row => !row.cold).map(row => row.id))
  const pending = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const ready = useRef(new Set<string>())
  const finishEntrance = useRef<(() => void) | undefined>(undefined)
  const deferredReveal = useRef<(() => void) | undefined>(undefined)
  const current = useRef({ rows, term, loadingLabel })
  const previousTerm = useRef(term)
  current.current = { rows, term, loadingLabel }

  useEffect(() => () => {
    for (const timer of pending.current.values()) clearTimeout(timer)
    pending.current.clear()
    motion.cancelReveal(deferredReveal.current)
    finishEntrance.current?.()
    finishEntrance.current = undefined
  }, [])

  useEffect(() => {
    const searchChanged = previousTerm.current !== term
    previousTerm.current = term
    const visibleIds = visible.current!
    const publish = (revealColdRows: boolean) => {
      const { rows, term, loadingLabel } = current.current
      const next = rows.filter(row => (!loadingLabel || row.local) &&
        (term || visibleIds.has(row.id)) && matchesTestFlightListSearch(row, term))
      const previous = published.current
      if (next.length === previous.length && next.every((row, index) => row === previous[index])) return
      const layoutChanged = !!previous[0]?.update !== !!next[0]?.update ||
        previous.some((row, index) => next[index]?.id !== row.id || !!next[index]?.update !== !!row.update)
      const animate = !searchChanged && (revealColdRows || layoutChanged)
      published.current = next
      if (animate) motion.animate(Animation.easeOut(0.24), () => setRendered(next))
      else setRendered(next)
    }
    const finishReveals = () => {
      if (pending.current.size) return
      const finish = finishEntrance.current
      finishEntrance.current = undefined
      finish?.()
    }
    const reveal = () => {
      deferredReveal.current = undefined
      for (const id of ready.current) visibleIds.add(id)
      ready.current.clear()
      publish(true)
      finishReveals()
    }
    const byId = new Map(rows.map(row => [row.id, row]))
    for (const id of visibleIds) if (!byId.has(id)) visibleIds.delete(id)
    const obsolete = new Set<ReturnType<typeof setTimeout>>()
    for (const [id, timer] of pending.current) {
      if (byId.get(id)?.cold) continue
      pending.current.delete(id)
      obsolete.add(timer)
    }
    for (const timer of pending.current.values()) obsolete.delete(timer)
    for (const timer of obsolete) clearTimeout(timer)
    const arrivals = rows.filter(row => !visibleIds.has(row.id) && !pending.current.has(row.id) && !ready.current.has(row.id))
    const cold = arrivals.filter(row => row.cold)
    for (const row of arrivals) if (!row.cold) visibleIds.add(row.id)
    if (cold.length > 1) finishEntrance.current ??= motion.hold()
    for (let slot = 0; slot < Math.min(cold.length, staggeredRows + 1); slot++) {
      const batch = cold.slice(slot, slot === staggeredRows ? undefined : slot + 1)
      if (slot === 0) {
        visibleIds.add(batch[0].id)
        continue
      }
      const timer = setTimeout(() => {
        for (const { id } of batch) {
          if (pending.current.get(id) !== timer) continue
          pending.current.delete(id)
          ready.current.add(id)
        }
        deferredReveal.current = reveal
        motion.revealWhenIdle(reveal)
      }, slot * rowStaggerMs)
      for (const { id } of batch) pending.current.set(id, timer)
    }
    publish(cold.length > 0 && cold.length === arrivals.length)
    if (!deferredReveal.current) finishReveals()
  }, [rows, term, loadingLabel, motion])

  const feedback = loadingLabel ? <ProgressView title={loadingLabel} progressViewStyle="circular"
    transition={Transition.opacity()} frame={feedbackFrame} /> : failure ? (
      <VStack spacing={4} transition={Transition.opacity()} frame={feedbackFrame}>
        <Text foregroundStyle="secondaryLabel" multilineTextAlignment="center">{failure.message}</Text>
        <Button title={failure.retryTitle} action={failure.retry} buttonStyle="borderless" frame={{ minWidth: 44, minHeight: 44 }} />
      </VStack>
    ) : null
  const [batchPending, setBatchPending] = useState(false)
  const streamAvailable = useRsdStreamAvailable()
  const cards = useMemo(() => new WeakMap<TestFlightListRow, VirtualNode>(),
    [onOpenHistory, openTitle, installedAccountValueFormat, streamAvailable])
  const list = useMemo(() => {
    const updates = rendered.flatMap(row => row.update ? [row.update] : [])
    const hasHeader = !term && updates.length > 0
    const updateAll = async () => {
      if (batchPending || !ensureDevicePairing()) return
      setBatchPending(true)
      try {
        const environment = streamAvailable ? undefined : getTestFlightDownloadEnvironment()
        const skipped = await enqueueTestFlightUpdates(updates, selectedAccount, environment)
        if (skipped) await showAlert({ title: allTitle, message: skippedFormat.replace("{0}", String(skipped)) })
      } finally {
        setBatchPending(false)
      }
    }
    const elements: VirtualNode[] = []
    if (hasHeader) elements.push(<HStack key="tf-update-header" spacing={8} transition={Transition.opacity()}>
        <Text font="subheadline" fontWeight="semibold" accessibilityAddTraits="isHeader">
          {updateLabel.replace("{0}", String(updates.length))}
        </Text>
        <Spacer />
        <Button title={allTitle} systemImage="arrow.down.circle" disabled={batchPending}
          frame={{ minHeight: 44 }} buttonStyle="borderless" action={updateAll} />
      </HStack>)
    for (const [index, row] of rendered.entries()) {
      let card = cards.get(row)
      if (!card) {
        card = <TestFlightCatalogCard key={row.id} row={row} onOpenHistory={onOpenHistory}
          openTitle={openTitle} installedAccountValueFormat={installedAccountValueFormat} streamAvailable={streamAvailable} />
        cards.set(row, card)
      }
      if (hasHeader && index === updates.length) elements.push(<Spacer key="tf-update-gap" frame={{ height: 4 }} accessibilityHidden />)
      elements.push(card)
    }
    return <Group>{elements}</Group>
  }, [rendered, cards, term, selectedAccount, updateLabel, allTitle, skippedFormat, batchPending, streamAvailable])
  if (!feedback) return list
  const hasRows = loadingLabel ? rows.some(row => row.local && matchesTestFlightListSearch(row, term)) : rendered.length > 0
  return hasRows ? <>{list}{feedback}</> : feedback
}
