import { WorkspaceRegion } from "../../../app/navigation/WorkspaceRegion"
import type { WorkspaceNavigation } from "../../../app/navigation/workspaceRoute"
import { VStack, HStack, ScrollView, Text, Button, Image, Spacer, useState, useRef, useMemo, useEffect, GeometryReader, Rectangle, LazyVGrid, ScrollViewReader } from "scripting"
import type { VirtualNode, Rect, ScrollViewProxy } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import { useTheme } from "../../../theme"
import { PaperRule, PaperKicker } from "../../../PaperElements"
import { AccountTile } from "../AccountCard/AccountTile"
import { AccountsBrand } from "../layouts/iPadSidebar"
import { AccountsEmptyState } from "./AccountsEmptyState"
import { AccountAddTrigger, type AddTriggerKind } from "../presentation/AccountAddTrigger"
import type { CardPresentations } from "../presentation/cardPresentations"
import type { CardOrigin } from "../presentation/CardSource"
import { animateState } from "../../../hooks/animateState"
import { useAccountListPresentation } from "./useAccountListPresentation"
import type { AccountSelection } from "../selection/controller"
import { LoginReset } from "../LoginReset/LoginReset"
import { accountCardAnimation } from "../../../motion"
import { accountCardHeight, accountSpace } from "../presentation/geometry"
import { scheduleUI } from "../../../hooks/scheduleUI"
import { useStableAction } from "../../../hooks/useStableAction"
import { AccountScanPlaceholder } from "./AccountScanStatus"
import { AccountCollectionHeader } from "../selection/AccountCollectionHeader"
import type { LoginResetController } from "../LoginReset/loginResetController"

type Props = { model: AccountsModel; selection: AccountSelection; loginReset: LoginResetController; navigation?: WorkspaceNavigation; width: number; wide: boolean; presentations?: CardPresentations; open: (id: string, origin: CardOrigin) => void; add: (kind: AddTriggerKind, origin: CardOrigin) => void }
export const AccountsList = ({ model, selection, loginReset, navigation, width, wide, presentations, open, add }: Props): VirtualNode => {
  const theme = useTheme(), [query, setQuery] = useState("")
  const { entries, hasLoaded, error, reveal } = useAccountListPresentation(model, presentations?.holdingAdd)
  // 后续扫描保留已展示的空状态，避免底部说明随短加载占位上下跳动。
  const initialLoading = !hasLoaded
  const inset = wide ? Math.min(56, Math.max(28, width * 0.06)) : 24
  const contentWidth = width - inset * 2
  // 手机不展示搜索入口，因此也不沿用宽屏中隐藏的筛选条件。
  const normalizedQuery = query.trim().toLowerCase()
  const visible = !wide || !normalizedQuery ? entries : entries.filter(entry => entry.search.includes(normalizedQuery))
  const columns = wide && contentWidth >= 480 ? 2 : 1
  const tileWidth = (contentWidth - (columns - 1) * 14) / columns
  const landing = useRef<Rect | undefined>(), proxy = useRef<ScrollViewProxy | undefined>()
  const frames = useRef(new Map<string, Rect>()), first = useRef<string | undefined>()
  const alive = useRef(true), preparations = useRef(new Map<ReturnType<typeof setTimeout>, () => void>())
  first.current = visible[0]?.id
  const nextUI = useStableAction((work?: () => Promise<void>): Promise<void> => new Promise(resolve => {
    const task = scheduleUI(() => {
      preparations.current.delete(task)
      if (!alive.current || !work) { resolve(); return }
      void work().then(resolve)
    })
    preparations.current.set(task, resolve)
  }))
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false; proxy.current = undefined
      preparations.current.forEach((resolve, task) => { clearTimeout(task); resolve() })
      preparations.current.clear()
    }
  }, [])
  const prepare = useStableAction(async (): Promise<void> => {
    // 首张卡片没有旧列表需要让位。先在蒙层后布置隐藏卡片，读取真实落点，
    // 避免空状态的临时几何在交接时跳到网格的最终位置。
    if (!entries.length) await nextUI(() => { reveal(); return Promise.resolve() })
    if (!alive.current) return
    await nextUI(() => withAnimation(accountCardAnimation(), "removed", () => {
      if (alive.current) { setQuery(""); proxy.current?.scrollTo("account-list-top", "top") }
    }))
    // 原生滚动完成后跨一轮读取最终几何；不按屏幕尺寸推算落点。
    if (alive.current) await nextUI()
  })
  useEffect(() => presentations?.bindInsertionTarget({ frame: () => first.current ? frames.current.get(first.current) ?? landing.current : landing.current, prepare, reveal }), [presentations, prepare, reveal])
  const cache = useRef(new Map<string, { wide: boolean; node: VirtualNode }>())
  const tiles = visible.map(entry => {
    let cached = cache.current.get(entry.id)
    if (!cached || cached.wide !== wide) {
      cached = { wide, node: <AccountTile selection={selection} key={entry.id} id={entry.id} model={model} wide={wide} hidden={false}
        hiddenSource={presentations?.hiddenSource(`detail:${entry.id}`)} arrivalSource={presentations?.arrivalSource(entry.id)} open={open} onFrame={frame => frames.current.set(entry.id, frame)} /> }
      cache.current.set(entry.id, cached)
    }
    return cached.node
  })
  const entryIds = useMemo(() => new Set(entries.map(entry => entry.id)), [entries])
  for (const id of cache.current.keys()) if (!entryIds.has(id)) { cache.current.delete(id); frames.current.delete(id) }
  const gridColumns = useMemo(() => Array.from({ length: columns }, () => ({ size: { type: "flexible" as const, min: 0 }, spacing: 14 })), [columns])
  const content = <ScrollView frame={{ minWidth: 0, maxWidth: Infinity, maxHeight: Infinity }} clipped
    refreshable={!wide ? model.load : undefined} scrollBounceBehavior="always">
    <VStack key="account-list-top" alignment="leading" spacing={24} padding={{ horizontal: inset, top: wide ? 32 : 22, bottom: 28 }} frame={{ width }}>
      <HStack alignment="top" spacing={10}>
        {wide ? <VStack alignment="leading" spacing={10}><PaperKicker>YOUR ACCOUNT COLLECTION</PaperKicker><Text font={{ name: "PingFangSC-Regular", size: 22 }}>商店账号</Text></VStack> : <AccountsBrand wide={false} />}
        <Spacer minLength={0} />
        <HStack spacing={12}>
          <LoginReset model={model} selection={selection} controller={loginReset} />
          <AccountAddTrigger selection={selection} kind="header" wide={wide} hidden={false} hiddenSource={presentations?.hiddenSource("add:header")} open={add} />
        </HStack>
      </HStack>
      <VStack alignment="leading" spacing={wide ? 16 : 12} frame={{ maxWidth: Infinity }}>
      <VStack spacing={0} frame={{ maxWidth: Infinity }}>
      {!wide ? <PaperRule crease /> : null}
      <AccountCollectionHeader selection={selection} model={model} total={entries.length} hasLoaded={hasLoaded} wide={wide} query={query} onQuery={setQuery} contentWidth={contentWidth} />
      </VStack>
      {error ? <HStack alignment="top"><Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.statusDanger}>{error}</Text><Spacer /><Button title="关闭" action={() => model.dismissError()} buttonStyle="plain" /></HStack> : null}
      {initialLoading && !entries.length ? <AccountScanPlaceholder /> : null}
      <VStack spacing={0} frame={{ maxWidth: Infinity, alignment: "topLeading" }}>
      <GeometryReader frame={{ height: 0 }} coordinateSpaces={[{ named: accountSpace }]}>{geometry => {
        const frame = geometry.frame({ named: accountSpace })
        landing.current = { x: frame.x, y: frame.y, width: tileWidth, height: accountCardHeight(wide) }
        return <Rectangle fill="clear" allowsHitTesting={false} />
      }}</GeometryReader>
      {!initialLoading && !visible.length ? <AccountsEmptyState width={contentWidth} searching={wide && !!query.trim()} failed={!!error && !entries.length}
        clearSearch={() => animateState(() => setQuery(""))} retry={() => { void model.load() }} /> : null}
      {visible.length ? <LazyVGrid columns={gridColumns} spacing={wide ? 14 : 16} alignment="leading">
        {tiles}
        {columns === 2 && visible.length % 2 === 1 ? <AccountAddTrigger key="add:grid" selection={selection} kind="grid" wide={wide} width={tileWidth} hidden={false} hiddenSource={presentations?.hiddenSource("add:grid")} open={add} /> : null}
      </LazyVGrid> : null}
      </VStack>
      </VStack>
      {!initialLoading ? <HStack spacing={6} frame={{ maxWidth: Infinity }} foregroundStyle={theme.textSecondary}>
        <Image systemName="lock.shield" font={11} /><Text font={{ name: "PingFangSC-Regular", size: 10 }}>账号上下文与 App 列表，由中转服务统一管理。</Text>
      </HStack> : null}
    </VStack>
  </ScrollView>
 const scroll = <AccountListScroll proxy={proxy}>{content}</AccountListScroll>
 return wide && navigation ? <WorkspaceRegion navigation={navigation} section="accounts" width={width} work>{scroll}</WorkspaceRegion> : scroll
}

// 阅读器只绑定原生滚动代理；children 节点不随滚动采样更新。
const AccountListScroll = ({ proxy, children }: { proxy: { current: ScrollViewProxy | undefined }; children: VirtualNode }): VirtualNode =>
  <ScrollViewReader>{value => { proxy.current = value; return children }}</ScrollViewReader>
