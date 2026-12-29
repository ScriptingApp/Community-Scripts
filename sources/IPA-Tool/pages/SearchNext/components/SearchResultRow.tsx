import {
  Button, HStack, Image, Rectangle, Spacer, Text, VStack,
  useCallback, useEffect, useState, type CommonViewProps,
} from "scripting"
import type { AppSearchResponse, AppVersionTuple } from "../../../types/appStore"
import { isAppSearchSuccess } from "../../../types/appStore"
import { useAppVersionSelection } from "../store/useAppVersionSelection"
import { formatSize } from "../../../utils"
import StarRating from "../../../components/StarRating"
import { appArtworkBadgeOverlay } from "../../../components/AppArtworkBadge"
import { useStoreCardActions } from "../../../components/StoreAppActions"
import { swipeActionButtonStyle } from "../../../components/SwipeActionStyle"
import CachedAppArtwork from "../../../components/CachedAppArtwork"
import CachedAppIconAccent from "../../../components/CachedAppIconAccent"
import { AppConfig } from "../../../constants/AppConfig"
import { PLATFORM } from "../../../constants/Platform"
import { fontCaption, fontAppName, GlassTag } from "./GlassTag"
import SkeletonShimmer from "./SkeletonShimmer"
import { useDownload } from "../../../hooks"
import type { AppVersionListProps } from "../../../components/AppVersionList"
import type { SearchCard } from "../model/searchCards"
import { freePriceLabels, tr, type AppLanguage } from "../../../localization"
import { displayError } from "../../../localization/feedback"

const formatRatingCount = (count?: number) =>
  count?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") ?? "0"

const freePriceTint = "secondaryLabel"
const paidPriceTint = "systemOrange"
const iconSize = 80
const iconFrame = { width: iconSize, height: iconSize }
const iconRadius = 17
const cardTransition = Transition.opacity()
const cardShape = { type: "rect", cornerRadius: 20 } as const
const cardStyle = {
  frame: { maxHeight: "infinity", maxWidth: "infinity", alignment: "leading" },
  glassEffect: { glass: UIGlass.regular(), shape: cardShape },
  background: {
    style: { color: "secondarySystemGroupedBackground", opacity: 0.32 },
    shape: cardShape,
  },
} satisfies CommonViewProps

function SearchResultDeleteAction({ id, label }: { id: string; label: string }) {
  const { removeTask } = useDownload(id)
  return <Button {...swipeActionButtonStyle} systemImage="trash" tint="systemRed"
    accessibilityLabel={label} action={removeTask} />
}

function SearchResultError({ title, message }: { title: string; message: string }) {
  return (
    <HStack spacing={16}>
      <Image
        systemName="exclamationmark.triangle"
        imageScale="large"
        foregroundStyle={paidPriceTint}
        frame={iconFrame}
      />
      <VStack alignment="leading" spacing={4}>
        <Text {...fontAppName}>{title}</Text>
        <Text {...fontCaption} foregroundStyle={freePriceTint}>{message}</Text>
      </VStack>
      <Spacer />
    </HStack>
  )
}

export default function SearchResultRow({ card, listRowInsets, onOpenHistory, onPurchase }: {
  card: SearchCard
  language?: AppLanguage
  listRowInsets: NonNullable<CommonViewProps["listRowInsets"]>
  onOpenHistory: (history: AppVersionListProps) => void
  onPurchase: (appId: string) => Promise<void>
}) {
  const [app, setApp] = useState(card.app)
  const result = app && isAppSearchSuccess(app) ? app : undefined
  const loading = app === undefined
  const placeholder = loading ? "placeholder" : null
  const iconUrl = result?.icon
  const { store, requestedVersion } = card
  const [explicitSelection, setExplicitSelection] = useState<AppVersionTuple | undefined>(undefined)
  const appId = result?.id
  const selectedVersion = useAppVersionSelection.useSelector(useCallback(
    (state: ReturnType<typeof useAppVersionSelection.getState>) => !requestedVersion && appId ? state[appId]?.[store.platform] : undefined,
    [appId, requestedVersion, store.platform],
  ))
  const downloadVersion = explicitSelection?.[0] ?? requestedVersion ?? selectedVersion?.internalVersion ?? result?.externalVersionId
  const request = result && { id: result.id, name: result.name, icon: result.icon, internalVersion: downloadVersion, store }
  const { button: downloadButton, downloadAction } = useStoreCardActions(request, "list")
  const displayVersion = explicitSelection
    ? (explicitSelection[1] === "????" ? explicitSelection[0] : explicitSelection[1])
    : selectedVersion?.bestChoice || result?.version || ""
  const price = result?.price
  const isFree = price !== undefined && freePriceLabels.includes(price)

  useEffect(() => {
    const reveal = (value: AppSearchResponse) => {
      void withAnimation(() => setApp(value))
    }
    const unsubscribe = card.subscribe(reveal)
    if (card.app && card.app !== app) reveal(card.app)
    return unsubscribe
  }, [card])

  return (
    <VStack
      {...cardStyle}
      listRowInsets={listRowInsets}
      listRowBackground={<></>}
      listRowSeparator="hidden"
      transition={cardTransition}
      trailingSwipeActions={{
        allowsFullSwipe: false,
        actions: result ? [
          <SearchResultDeleteAction id={result.id} label={tr("删除下载任务")} />,
          ...(downloadAction ? [downloadAction] : []),
          <Button {...swipeActionButtonStyle} key="purchase" systemImage="cart.badge.plus" tint="systemYellow"
            accessibilityLabel={tr("购买")} action={() => onPurchase(result.id)} />,
        ] : [],
      }}
    >
      <VStack
        alignment="leading"
        padding={true}
        spacing={8}
        background={AppConfig.appearance.appIconAccent && iconUrl
          ? <CachedAppIconAccent iconUrl={iconUrl} />
          : undefined}
        overlay={loading ? <SkeletonShimmer cornerRadius={cardShape.cornerRadius} /> : undefined}
      >
        {app && !isAppSearchSuccess(app) ? (
          <SearchResultError title={tr("未找到应用")} message={displayError(app.error, "搜索失败，请重试")} />
        ) : (
          <>
            <HStack spacing={8}>
              <Text {...fontAppName} truncationMode="tail" lineLimit={1} redacted={placeholder} accessibilityHidden={loading}>
                {result?.name ?? "App Name Placeholder"}
              </Text>
              <Spacer />
              <Button
                action={() => {
                  if (!result) return
                  onOpenHistory({
                    id: result.id,
                    name: result.name,
                    store,
                    startVersionId: store.platform === PLATFORM.TV ? result.externalVersionId : undefined,
                    callback: (id, item) => {
                      if (requestedVersion) setExplicitSelection(item)
                      else useAppVersionSelection.dispatchState([id, store.platform, item])
                    },
                  })
                }}
                buttonStyle="plain"
                transition={Transition.opacity()}
                disabled={loading}
                accessibilityHidden={loading}
                redacted={placeholder}
              >
                <>
                  <Text {...fontCaption}>{store.platform === PLATFORM.TV ? tr("TV历史") : tr("历史")}</Text>
                  <Image systemName="chevron.right" imageScale="small" />
                </>
              </Button>
            </HStack>
            <Rectangle
              fill={{ light: "systemGray3", dark: "systemGray2" }}
              frame={{ height: 0.8, maxWidth: "infinity" }}
              opacity={0.7}
            />
            <HStack spacing={16}>
              <HStack padding={{ trailing: -20 }}>
                <CachedAppArtwork iconUrl={iconUrl} size={iconSize} cornerRadius={iconRadius}
                  overlay={result?.lookupKind === "mac-software" ? appArtworkBadgeOverlay("mac") : undefined} />
                <VStack alignment="leading" spacing={4} redacted={placeholder} accessibilityHidden={loading}>
                  <HStack spacing={4}>
                    <GlassTag foregroundStyle={price && !isFree ? paidPriceTint : freePriceTint}>
                      {isFree ? tr("免费") : result ? price ?? "—" : "Price placeholder"}
                    </GlassTag>
                    <GlassTag>{result ? result.category ?? "" : "Category placeholder"}</GlassTag>
                  </HStack>
                  <HStack spacing={4}>
                    <GlassTag>{result ? displayVersion : "Version placeholder"}</GlassTag>
                    <GlassTag>{result ? formatSize(result.size ?? 0) : "Size placeholder"}</GlassTag>
                  </HStack>
                  <HStack spacing={4} clipped>
                    <StarRating score={result?.averageUserRating ?? 0} size="medium" />
                    <Text {...fontCaption} foregroundStyle={freePriceTint} lineLimit={1} truncationMode="tail">
                      ({formatRatingCount(result?.userRatingCount)})
                    </Text>
                  </HStack>
                </VStack>
              </HStack>
              <Spacer />
              {downloadButton ?? (
                <Text {...fontAppName} redacted="placeholder" accessibilityHidden>GET</Text>
              )}
            </HStack>
          </>
        )}
      </VStack>
    </VStack>
  )
}
