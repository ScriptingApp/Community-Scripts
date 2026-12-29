import { Button, EmptyView, HStack, Image, LazyVStack, NavigationStack, ProgressView, ScrollView, Spacer, Text, VStack, ZStack, useCallback, useMemo, useRef, useState } from "scripting"
import CloseButton from "../../components/CloseButton"
import EmptyState, { SearchEmptyState } from "../../components/EmptyState"
import { PageBackground } from "../../components/PageBackground"
import { GlassBadge, getGlassBadgeTokens } from "../../components/GlassBadge"
import { useSubmittedListSearch } from "../../hooks/useSubmittedListSearch"
import type { TestFlightApp } from "../../services/api/testFlight"
import { useTestFlightCatalog } from "./catalog/useTestFlightCatalog"
import { matchesTestFlightListSearch } from "./catalog/catalog"
import { useTestFlightListFrame } from "./catalog/useTestFlightListFrame"
import type { TestFlightListMotion } from "./catalog/testFlightListMotion"
import type { TestFlightCatalogPreload } from "./catalog/catalogPreload"
import TestFlightCatalogList from "./catalog/TestFlightCatalogList"
import TestFlightAccountPicker from "./catalog/TestFlightAccountPicker"
import TestFlightEnvironmentMenu from "./catalog/TestFlightEnvironmentMenu"
import TestFlightFallbackRegionMenu from "./catalog/TestFlightFallbackRegionMenu"
import TestFlightHistory from "./history/TestFlightHistory"
import { useTestFlightUpdateData, useTestFlightUpdateRefreshing } from "./updates/useTestFlightUpdates"
import { tr, type AppLanguage } from "../../localization"
import { COUNTRIES, countryCodeToStoreId } from "../../utils/countries"

const headerBadgeStyle = "slate"
const headerBadgeTint = getGlassBadgeTokens(headerBadgeStyle).tint
const catalogInset = 24
const fallbackRegions = COUNTRIES.filter(({ code }) => countryCodeToStoreId(code))

type UseCatalogJobs = ReturnType<typeof useTestFlightCatalog>["useCatalogJobs"]

function TestFlightRefreshButton({ accounts, useCatalogJobs, loadingInList, title, refreshingLabel, onRefresh }: {
  accounts: string[]
  useCatalogJobs: UseCatalogJobs
  loadingInList: boolean
  title: string
  refreshingLabel: string
  onRefresh: () => void
}) {
  const catalogRefreshing = useCatalogJobs(jobs => accounts.some(account => jobs.has(account)))
  const updating = useTestFlightUpdateRefreshing()
  const refreshing = catalogRefreshing || updating
  const showProgress = refreshing && !loadingInList
  return (
    <Button action={onRefresh} disabled={refreshing || !accounts.length} accessibilityLabel={refreshing ? refreshingLabel : title}>
      <ZStack frame={{ width: 20, height: 20 }}>
        {showProgress
          ? <ProgressView progressViewStyle="circular" controlSize="small" />
          : <Image systemName="arrow.clockwise" />}
      </ZStack>
    </Button>
  )
}

function TestFlightCatalogRetry({ accounts, useCatalogJobs, title, onRetry }: {
  accounts: string[]
  useCatalogJobs: UseCatalogJobs
  title: string
  onRetry: (account: string) => Promise<void>
}) {
  const retrying = useCatalogJobs(jobs => accounts.some(account => jobs.has(account)))
  return <Button title={title} systemImage="arrow.clockwise" buttonStyle="plain" disabled={retrying}
    action={() => { for (const account of accounts) void onRetry(account) }} />
}

export default function TestFlightView({ language, preload, motion, onRefreshUpdates }: {
  language?: AppLanguage
  preload: TestFlightCatalogPreload
  motion: TestFlightListMotion
  onRefreshUpdates: () => void
}) {
  const updateData = useTestFlightUpdateData(motion)
  const { keyword, searchProps } = useSubmittedListSearch(tr("搜索 App 名称或 ID"))
  const [history, setHistory] = useState<{ key: number; account: string; app: TestFlightApp }>()
  const historyKey = useRef(0)
  const {
    accounts, rows: catalogRows, term, signedOut, selectedAccount, selectAccount, selectionPhase, selectionError, retrySelection, syncAccounts,
    catalogLoading, refreshAccount, refresh, failedAccounts: catalogErrors, hasSignedInAccounts: hasCatalogAccounts, useCatalogJobs,
  } = useTestFlightCatalog(keyword, preload, motion)
  const selectionProgress = selectionPhase === "login" ? tr("正在登录") : selectionPhase === "catalog" ? tr("正在加载测试 App") : undefined
  const frame = useTestFlightListFrame({
    rows: catalogRows, selectedAccount, selectionPhase, selectionError, catalogLoading,
    failedAccounts: catalogErrors, hasSignedInAccounts: hasCatalogAccounts,
  }, updateData, motion)
  const { rows, failedAccounts, hasSignedInAccounts, selectedAccount: displayedAccount, selectionError: displayedError } = frame
  const loadingLabel = frame.selectionPhase === "login" ? tr("正在登录")
    : frame.selectionPhase === "catalog" || frame.catalogLoading ? tr("正在加载测试 App") : undefined
  const hasFeedback = !!(loadingLabel || displayedError)
  const matchingCount = useMemo(() => term ? rows.filter(row => matchesTestFlightListSearch(row, term)).length : rows.length, [rows, term])
  const showEmptySearch = !!term && !hasFeedback && !matchingCount
  const showEmptyCatalog = !term && !hasFeedback && !rows.length && !failedAccounts.length
  const showCatalogHeader = !term || hasFeedback || matchingCount > 0
  const refreshingLabel = tr("正在刷新 TestFlight")
  const regionOptions = useMemo(() => fallbackRegions.map(({ code, name }) => ({ code, title: tr(name) })), [language])

  const openHistory = useCallback((account: string, app: TestFlightApp) =>
    setHistory({ key: ++historyKey.current, account, app }), [])

  const catalogHeader = showCatalogHeader ? <HStack key="catalog-header" spacing={8} padding={{ top: 8 }}>
    <Image
      systemName="square.grid.2x2"
      font="footnote"
      foregroundStyle="secondaryLabel"
      accessibilityHidden
    />
    <Text font="subheadline" fontWeight="semibold" lineLimit={1} layoutPriority={1} accessibilityAddTraits="isHeader">
      {tr("测试 App")}</Text>
    {!hasFeedback ? <GlassBadge style={headerBadgeStyle}>
      <Text font="footnote" fontWeight="medium" foregroundStyle={headerBadgeTint} accessibilityLabel={tr("{0} 个测试 App", matchingCount)}>
        {matchingCount}
      </Text>
    </GlassBadge> : null}
    <Spacer minLength={8} />
    <TestFlightEnvironmentMenu title={tr("切换环境")} defaultTitle={tr("默认")}
      saveError={tr("无法保存设备环境，请重试")} />
    <TestFlightFallbackRegionMenu
      options={regionOptions}
      title={tr("备用地区")}
      disabledTitle={tr("不使用备用地区")}
      saveError={tr("无法保存备用地区，请重试")}
    />
  </HStack> : null

  return (
    <NavigationStack>
      <ZStack
        navigationTitle="TestFlight"
        toolbarTitleDisplayMode="automatic"
        {...searchProps}
        toolbar={{
          topBarLeading: <CloseButton />,
          topBarTrailing: accounts.length ? (
            <TestFlightAccountPicker accounts={accounts} signedOut={signedOut} selection={selectedAccount}
              progress={selectionProgress}
              labels={{
                all: tr("全部账号"),
                signIn: tr("登录"),
                signInTitle: tr("登录账号"),
                picker: tr("按 TestFlight 账号筛选"),
                needsSignIn: tr("有账号尚未登录 TestFlight"),
                signedOut: tr("未登录"),
              }}
              onSelect={selectAccount} />
          ) : undefined,
          primaryAction: <TestFlightRefreshButton accounts={accounts} useCatalogJobs={useCatalogJobs} loadingInList={!!loadingLabel}
            title={tr("刷新 TestFlight")} refreshingLabel={refreshingLabel}
            onRefresh={() => { onRefreshUpdates(); void refresh(true) }} />,
        }}
        onAppear={syncAccounts}
        navigationDestination={{
          isPresented: !!history,
          onChanged: presented => { if (!presented) setHistory(undefined) },
          content: history ? <TestFlightHistory key={history.key} account={history.account} app={history.app} /> : <EmptyView />,
        }}
      >
        <PageBackground />
        <ScrollView scrollBounceBehavior="basedOnSize" scrollDismissesKeyboard="immediately"
          onScrollPhaseChange={motion.onScrollPhaseChange}>
          <LazyVStack alignment="leading" spacing={12} padding={{ horizontal: catalogInset, bottom: showEmptyCatalog ? 0 : 16 }}
            swipeActionsContainer>
            {showEmptyCatalog ? (
              <VStack key="catalog-empty" alignment="leading" spacing={12}
                containerRelativeFrame={{ axes: "vertical", count: 1, spacing: 0 }}>
                {catalogHeader}
                <EmptyState title={hasSignedInAccounts ? tr("暂无 Beta App") : tr("登录后查看测试 App")}
                  systemImage={hasSignedInAccounts ? "shippingbox" : "person.crop.circle"}
                  frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "center" }} />
              </VStack>
            ) : catalogHeader}
            {!term && !loadingLabel && failedAccounts.length ? (
              <TestFlightCatalogRetry accounts={failedAccounts} useCatalogJobs={useCatalogJobs}
                title={tr("无法加载 TestFlight，请重试")} onRetry={refreshAccount} />
            ) : null}
            <TestFlightCatalogList key={displayedAccount ?? ""} rows={rows} term={term} motion={motion}
              loadingLabel={loadingLabel} onOpenHistory={openHistory} openTitle={tr("打开")}
              failure={displayedAccount && displayedError ? {
                message: displayedError, retryTitle: tr("重试"), retry: () => retrySelection(displayedAccount),
              } : undefined}
              selectedAccount={displayedAccount} updateLabel={tr("可更新 {0} 项")} allTitle={tr("全部更新")}
              skippedFormat={tr("{0} 项未加入更新队列，请检查对应账号或在下载页处理现有任务。")}
              installedAccountValueFormat={tr("{0}，安装账号 {1}")} />
          </LazyVStack>
        </ScrollView>
        {showEmptySearch ? (
          <SearchEmptyState title={tr("未找到匹配的 App")} />
        ) : null}
      </ZStack>
    </NavigationStack>
  )
}
