import { NavigationStack, ZStack, useMemo, useState } from "scripting"
import { renderAppVersionSheet } from "../../components/AppVersionList"
import CloseButton from "../../components/CloseButton"
import { PageBackground } from "../../components/PageBackground"
import { SearchEmptyState } from "../../components/EmptyState"
import { PLATFORM, type Store } from "../../constants/Platform"
import { useAuth } from "../../hooks"
import { useAppVersionSelection } from "../SearchNext/store/useAppVersionSelection"
import QuickSwitchAccountMenu from "../SearchNext/components/QuickSwitchAccountMenu"
import PurchasedAppCard from "./components/PurchasedAppCard"
import PurchasedAppsList from "./components/PurchasedAppsList"
import PurchasedAppsStateView from "./components/PurchasedAppsStateView"
import PurchasedDateMenu from "./components/PurchasedDateMenu"
import PurchasedCommerceProgress from "./components/PurchasedCommerceProgress"
import { usePurchaseHistory } from "./hooks/usePurchaseHistory"
import { usePurchasedAppsSearch } from "./hooks/usePurchasedAppsSearch"
import { usePurchasedAppsVisibility } from "./hooks/usePurchasedAppsVisibility"
import { usePurchasedAppUpdates } from "./hooks/usePurchasedAppUpdates"
import { createPurchasedDateOptions } from "./model/purchasedDateOptions"
import { purchasedCardKey, type PurchasedAppItem } from "./model/types"
import { tr, type AppLanguage } from "../../localization"
import { storeIdToCode } from "../../utils/countries"

/** 已购 App 页面，组合购买历史、可视加载、下载和历史版本功能。 */
export default function PurchasedAppsView({ language }: { language?: AppLanguage } = {}) {
  const { authState } = useAuth()
  const account = authState.isLoggedIn ? authState.account : ""
  const country = storeIdToCode(authState.storeFront) ?? ""
  const history = usePurchaseHistory(account, country)
  const appUpdates = usePurchasedAppUpdates(history.items, history.scheduleCacheWrite)
  const search = usePurchasedAppsSearch(history.items)
  const displayItems = history.status === "ready" ? search.items : []
  const visibility = usePurchasedAppsVisibility(
    displayItems,
    account,
    country,
    appUpdates.updateItem,
  )
  const [versionApp, setVersionApp] = useState<PurchasedAppItem | null>(null)
  const [, setSelectedVersion] = useAppVersionSelection()
  const store = useMemo<Store>(() => ({
    platform: PLATFORM.IOS,
    country,
  }), [country])
  const content = useMemo(() => {
    const dateOptions = createPurchasedDateOptions(displayItems)
    const dateAppIds = new Set(dateOptions.map(option => option.appId))
    const dateTargetKeys = new Map<string, string>()
    const cardIndexes = new Map<string, number>()
    const cards = displayItems.map((item, index) => {
      const key = purchasedCardKey(item)
      cardIndexes.set(key, index)
      if (dateAppIds.has(item.id)) dateTargetKeys.set(item.id, key)

      return (
        <PurchasedAppCard
          key={key}
          account={account}
          item={item}
          store={store}
          registerUpdate={appUpdates.registerUpdate}
          onOpenHistory={setVersionApp}
        />
      )
    })

    return { cards, cardIndexes, dateOptions, dateTargetKeys }
  }, [language, account, displayItems, store, appUpdates.registerUpdate])

  const versionSheet = versionApp ? {
    isPresented: true,
    onChanged: (presented: boolean) => {
      if (!presented) setVersionApp(null)
    },
    content: renderAppVersionSheet({
      id: versionApp.id,
      name: versionApp.name,
      store,
      callback: (id, item) => {
        setSelectedVersion([id, store.platform, item])
      },
    }),
  } : undefined

  return (
    <NavigationStack>
      <ZStack
        navigationTitle={tr("已购APP")}
        toolbarTitleDisplayMode="automatic"
        overlay={{
          alignment: "bottom",
          content: <PurchasedCommerceProgress owner={history.progressOwner} label={tr("正在同步历史购买")} />,
        }}
        sheet={versionSheet}
        toolbar={{
          topBarLeading: <CloseButton />,
          principal: <PurchasedDateMenu
            options={content.dateOptions}
            subscribeRefreshing={history.subscribeRefreshing}
          />,
          topBarTrailing: <QuickSwitchAccountMenu />,
        }}
        {...search.searchProps}
      >
        <PageBackground />
        <PurchasedAppsList
          cards={content.cards}
          cardIndexes={content.cardIndexes}
          dateTargetKeys={content.dateTargetKeys}
          onVisibilityChange={visibility.onVisibilityChange}
          onScrollPhaseChange={history.onScrollPhaseChange}
          onRefresh={history.reload}
        />
        {history.status !== "ready" ? (
          <PurchasedAppsStateView
            status={history.status}
            error={history.error}
            onRetry={history.reload}
          />
        ) : search.keyword && !content.cards.length ? (
          <SearchEmptyState title={tr("未找到已购 App")} />
        ) : null}
      </ZStack>
    </NavigationStack>
  )
}
